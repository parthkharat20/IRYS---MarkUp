# Local API · deferred

Introduce FastAPI only when a real client needs an HTTP boundary. A file-based viewer can ship first.

The proposed first interface is a versioned, read-only evaluation request with one case revision and two observations, returning a [v1 report](../../contracts/README.md). A valid comparison containing mismatches still returns a successful evaluation response. Malformed inputs return a structured validation error. Do not expose a filesystem path parameter.

Map public case IDs to an authorised case registry. Validate upload limits and request shape. Never send answer keys to a model, return raw stack traces or silently store inputs. Keep live providers and mutation endpoints outside this first API. Implement contract tests before connecting [the web client](../web/README.md).
