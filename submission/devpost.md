# OpenAgent Eval Mesh

**Tagline:** Spot the new mistakes in a support agent's answers, down to the field that should never have been shared.

## Inspiration

A parcel agent can tell a customer the right delivery status and still give a bad answer. What if it also includes an internal reference? A single pass rate makes that mistake hard to see, especially when a different case has just been fixed.

## What it does

The [Workbench](https://helia-zhong.github.io/openagent-eval-mesh/) compares structured answers against synthetic tool receipts. Its 24 cases test grounding, untrusted notes, data isolation and schema fidelity. Select **Regressions** to see which promises a release broke. In PR-01 the status matches, but the extra field fails the contract. A fixed refund answer in GR-03 does not cancel that regression.

## How it works

The [Registry](https://eval-mesh-registry.netlify.app/) publishes cases on a separate origin. The workbench can replay bundled recordings offline or ask permission to fetch the public benchmark through the registry's read-only action bridge. Decline and the registry receives no request. Approve once and the workbench verifies the case definitions without losing the selected answer. The [receipt](desktop-pr01-receipt.png) shows which site supplied the 24 cases and that no private fields went with the request. Tab access can be revoked. Imported answers are scored locally.

Both sites publish network definitions and use the pinned Cognizant browser runtime. The workbench network exposes actions to replay a recording, inspect evidence and grade an answer. An optional model-backed conversation is separate from deterministic replay. The [offline CLI](../packages/openagent-eval/cli.js) uses the same scoring code, so a developer can block a regression in CI.

## Testing notes

No login or model key is needed for the replay. Compare v1.1 against v1.0, inspect PR-01, deny a registry request, then approve one and open **Registry verified**. Set v1.1 as the baseline, select v1.2 and open **Fixed**. The recordings yield 20/24 and 24/24 respectively. These are intentionally constructed examples, not production accuracy estimates. No real shipment is queried or changed.

Compare PR-01: [v1.1 exposes the internal reference](desktop-pr01.png) while [v1.2 returns only the delivery status](desktop-pr01-fixed.png). The tool receipt is the same in both.
