import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";

export default defineConfig({
	site: "https://mikitylife.com",
	output: "server",
	// 従量課金のCloudflare Imagesを使わないよう、画像は変換せずそのまま配信する
	adapter: cloudflare({ imageService: "passthrough" }),
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	// 旧Next.js版から引き継いだリダイレクト
	redirects: {
		"/stories": { status: 301, destination: "/blog" },
		"/work": { status: 301, destination: "/blog" },
		// WORKとSTUDYはCAREERに統合した
		"/category/work": { status: 301, destination: "/category/career" },
		"/category/study": { status: 301, destination: "/category/career" },
		"/category/training": { status: 301, destination: "/category/train" },
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto", coalesce: true }),
			storage: r2({ binding: "MEDIA" }),
			// 本番のDB更新はデプロイ前に `emdash migrate` で行う（無料プランのCPU制限で途中停止するため）
			migrations: { runtime: "check", dev: "auto" },
		}),
	],
	// 日本語は端末のフォント（Mac・iPhoneはヒラギノ、AndroidはNoto）を使う。
	// Noto Sans JPを読み込むと、全ページに約290KBのフォント定義と121本の先読みが入っていた（2026-12-12 サイトレビュー）
	fonts: [
		{
			provider: fontProviders.google(),
			name: "Jost",
			cssVariable: "--font-latin",
			weights: [300, 400, 500],
			styles: ["normal"],
			fallbacks: ["sans-serif"],
		},
	],
	devToolbar: { enabled: false },
});
