import { ReactNode } from "react";

export default function ItemBadge({ type, children }: { type: string; children?: ReactNode }) {
	const colors: Record<string, string> = {
		lesson: "#7aa684",
		reading: "#7aa684",
		video: "#bfa3e6",
		"nature study": "#e7b56a",
		narration: "#7aa684",
		copywork: "#e7b56a",
		writing: "#bfa3e6",
	};

	const bg = colors[type] ?? "#7aa684";

	return (
		<span
			style={{
				display: "inline-flex",
				alignItems: "center",
				padding: "2px 8px",
				borderRadius: 999,
				fontSize: 11,
				fontWeight: 700,
				textTransform: "capitalize",
				background: bg,
				color: "#fff",
			}}
		>
			{children ?? type}
		</span>
	);
}
