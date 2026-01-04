"use client";

import { useEffect, useState } from "react";

export default function TestBackendPage() {
	const [health, setHealth] = useState("loading...");
	const [crawlResult, setCrawlResult] = useState("");
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState(null);

	// cek backend hidup
	useEffect(() => {
		fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/health`)
			.then((res) => res.json())
			.then((json) => setHealth(JSON.stringify(json, null, 2)))
			.catch((err) => setError(err.message));
	}, []);

	// trigger crawler
	const triggerCrawl = async () => {
		setLoading(true);
		setError(null);
		setCrawlResult("");

		try {
			const res = await fetch(
				`${process.env.NEXT_PUBLIC_API_BASE_URL}/crawl/scopus`
			);
			const data = await res.json();
			setCrawlResult(JSON.stringify(data, null, 2));
		} catch (err) {
			setError(err.message);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div style={{ padding: 20 }}>
			<h2>Backend Health</h2>
			<pre>{health}</pre>

			<hr />

			<h2>Scopus Crawler</h2>
			<button onClick={triggerCrawl} disabled={loading}>
				{loading ? "Crawling..." : "Start Crawl"}
			</button>

			{error && <pre style={{ color: "red" }}>{error}</pre>}
			{crawlResult && <pre>{crawlResult}</pre>}
		</div>
	);
}
