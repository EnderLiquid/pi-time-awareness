import { defineTool, type ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";
import { getLastTimeAnchorInjectedAt, shouldInjectTimeAnchor } from "./shared/state.js";
import { buildTimeToolPayload, buildTimestampMessage } from "./shared/time.js";

const EMPTY_TOOL_PARAMS = Type.Object({});

const timeTool = defineTool({
	name: "time",
	label: "Time",
	description:
		"Get the exact current time in the runtime's local timezone. " +
		"Time anchors are at least an hour apart and serve only as rough references for the current time. " +
		"Call this tool whenever the exact current time matters, even if a recent anchor is available. " +
		"Returns `display` (a formatted local time string) and `unixMs` (a Unix timestamp in milliseconds).",
	promptSnippet: "Get the exact current time.",
	parameters: EMPTY_TOOL_PARAMS,
	async execute() {
		const payload = buildTimeToolPayload(Date.now());
		return {
			content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
			details: payload,
		};
	},
});

export default function piTimeAwareness(pi: ExtensionAPI): void {
	pi.registerTool(timeTool);

	pi.on("before_agent_start", (_event, ctx) => {
		const lastInjectedAt = getLastTimeAnchorInjectedAt(ctx.sessionManager.getBranch());
		const now = Date.now();

		if (!shouldInjectTimeAnchor(lastInjectedAt, now)) return;

		return {
			message: buildTimestampMessage(now),
		};
	});
}
