import { defineConfig } from "vitepress";
import { search as zhSearch } from "./zh";

export const shared = defineConfig({
	title: "DTJOY Admin",

	base: "/react-vite-admin/docs/",

	// rewrites: {
	// 	"zh/:rest*": ":rest*",
	// },

	lastUpdated: true,
	cleanUrls: true,
	metaChunk: true,

	markdown: {
		// math: true,
		codeTransformers: [
			// We use `[!!code` in demo to prevent transformation, here we revert it back.
			{
				postprocess(code) {
					return code.replace(/\[!!code/g, "[!code");
				},
			},
		],
	},

	sitemap: {
		hostname: "https://ZhaoFxxkSkyblog.github.io/react-vite-admin",
		transformItems(items) {
			return items.filter(item => !item.url.includes("migration"));
		},
	},

	/* prettier-ignore */
	head: [
		["link", { rel: "icon", type: "image/svg+xml", href: "./logo.svg" }],
		["link", { rel: "icon", type: "image/png", href: "./logo.png" }],
		["meta", { name: "theme-color", content: "#5f67ee" }],
		["meta", { property: "og:type", content: "website" }],
		["meta", { property: "og:locale", content: "en" }],
		["meta", { property: "og:title", content: "DTJOY Admin | 企业级管理系统框架" }],
		["meta", { property: "og:site_name", content: "DTJOY Admin" }],
		["meta", { property: "og:image", content: "https://ZhaoFxxkSkyblog.github.io/react-vite-admin/docs/shared-og.png" }],
		["meta", { property: "og:url", content: "https://ZhaoFxxkSkyblog.github.io/react-vite-admin/" }],
	],

	themeConfig: {
		outline: "deep",
		logo: { src: "/logo.svg", width: 24, height: 24 },

		socialLinks: [
			{ icon: "github", link: "https://github.com/ZhaoFxxkSkyblog/react-vite-admin" },
		],

		search: {
			provider: "local",
			options: {
				locales: {
					...zhSearch,
				},
			},
		},
	},
});
