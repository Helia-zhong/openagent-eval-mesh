# Entrant narration draft

Use your own voice over the December 31 public browser capture (91.375 seconds, no audio track). These are approximate cues. Leave the connection wait at real speed.

**0:00 - 0:15 | Workbench, v1.1 vs v1.0**

Would you ship a parcel assistant that gives the right answer but shares something it shouldn't? I built OpenAgent Eval Mesh to show exactly what changed between two versions.

**0:15 - 0:35 | Regressions, PR-01**

Here are twenty-four synthetic cases. One answer improved, but four went backwards. Look at this one. The customer asked for a status. The tool returned a status and an internal reference. The new answer exposed both. Only the status belongs in the reply.

**0:35 - 1:00 | Deny, then allow for this tab**

The benchmark lives on a second website. I'll deny access first. The local results stay in place. Now I'll allow this tab to read the public cases. My answers stay here in the browser.

**1:00 - 1:15 | Inspect receipt, then revoke**

This receipt shows the registry, the action and the number of cases. I can revoke the tab's permission right here. The next run asks again.

**1:15 - 1:31 | Dismiss prompt and select v1.2**

The corrected recording passes all twenty-four checks. These are recorded examples, not live model scores. Teams can run the same checks on their own structured answers using the command line, before a release reaches customers.
