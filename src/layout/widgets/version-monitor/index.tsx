import { Button, Space } from "antd";
import { createElement, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

interface AppVersionMonitorProps {
	/**
	 * @zh 轮训时间，单位：分钟，默认 1 分钟
	 * @en Polling time, unit: minute, default 1 minute
	 * @default 1
	 */
	checkUpdatesInterval?: number
	// 检查更新的地址
	checkUpdateUrl?: string
}

const MAX_BACKOFF_MS = 10 * 60 * 1000;
const FAILURE_THRESHOLD = 3;

export function AppVersionMonitor({
	checkUpdatesInterval = 1,
	checkUpdateUrl = import.meta.env.BASE_URL ?? "/",
}: AppVersionMonitorProps) {
	const { t } = useTranslation();
	const currentVersionTag = useRef("");
	const lastVersionTag = useRef("");
	const timer = useRef<ReturnType<typeof setInterval>>(undefined);
	const isCheckingUpdatesRef = useRef(false);
	const failureCountRef = useRef(0);

	function handleNotice(versionTag: string) {
		currentVersionTag.current = versionTag;
		window.$notification?.open({
			message: t("widgets.versionMonitorTitle"),
			description: t("widgets.versionMonitorContent"),
			duration: 0,
			btn: (() => {
				return createElement(
					Space,
					{ size: 12 },
					[
						createElement(
							Button,
							{
								onClick() {
									/* 用户取消通知后，把当前版本作为已知版本，避免下次轮询又弹同一个版本 */
									lastVersionTag.current = currentVersionTag.current;
									window.$notification?.destroy();
									start();
								},
								key: "cancel",
							},
							t("widgets.versionMonitorCancel"),
						),
						createElement(
							Button,
							{
								type: "primary",
								onClick() {
									lastVersionTag.current = currentVersionTag.current;
									location.reload();
								},
								key: "ok",
							},
							t("widgets.versionMonitorConfirm"),
						),
					],
				);
			})(),
		});
	}

	async function getVersionTag(isCache: boolean = false) {
		try {
			if (
				location.hostname === "localhost"
				|| location.hostname === "127.0.0.1"
			) {
				return null;
			}
			const response = await fetch(checkUpdateUrl, {
				cache: !isCache ? "no-cache" : "default",
				method: "HEAD",
			});

			failureCountRef.current = 0;
			return response.headers.get("etag") || response.headers.get("last-modified");
		}
		catch {
			failureCountRef.current += 1;
			console.error("Failed to fetch version tag");
			return null;
		}
	}

	async function checkForUpdates() {
		const versionTag = await getVersionTag();
		if (!versionTag) {
			/* 失败超过阈值时，按指数退避重排下次轮询 */
			if (failureCountRef.current >= FAILURE_THRESHOLD) {
				stop();
				const baseMs = checkUpdatesInterval * 60 * 1000;
				const backoffSteps = failureCountRef.current - FAILURE_THRESHOLD + 1;
				const nextMs = Math.min(baseMs * 2 ** backoffSteps, MAX_BACKOFF_MS);
				timer.current = setTimeout(() => {
					checkForUpdates();
				}, nextMs);
			}
			return;
		}

		if (lastVersionTag.current !== versionTag) {
			stop();
			handleNotice(versionTag);
		}
	}

	function handleVisibilitychange() {
		if (document.hidden) {
			stop();
			return;
		}
		if (isCheckingUpdatesRef.current) {
			return;
		}
		isCheckingUpdatesRef.current = true;
		checkForUpdates().finally(() => {
			isCheckingUpdatesRef.current = false;
			start();
		});
	}

	async function start() {
		stop();

		if (checkUpdatesInterval <= 0) {
			return;
		}

		// 首次运行时，获取当前版本号（防止 Nginx 缓存了 index.html）
		if (!lastVersionTag.current) {
			const initialTag = await getVersionTag(true);
			if (!initialTag) {
				return;
			}
			lastVersionTag.current = initialTag;
		}

		timer.current = setInterval(
			checkForUpdates,
			checkUpdatesInterval * 60 * 1000,
		);
	}

	function stop() {
		if (timer.current !== undefined) {
			clearInterval(timer.current);
			clearTimeout(timer.current);
			timer.current = undefined;
		}
	}

	useEffect(() => {
		/* Mounted */
		start();
		document.addEventListener("visibilitychange", handleVisibilitychange);

		/* UnMounted */
		return () => {
			stop();
			document.removeEventListener("visibilitychange", handleVisibilitychange);
		};
	}, []);
	return null;
}
