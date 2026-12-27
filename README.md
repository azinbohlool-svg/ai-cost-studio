# AI Cost Studio — MVP v0.1

AI Infrastructure Sizing and Cost Optimization Platform

AI Cost Studio is a browser-based decision-support tool for enterprise AI investments. It translates business use cases into workload and token-cost estimates, screens model–GPU memory fit, and compares user-entered benchmark results and infrastructure quotes. It is not a production capacity guarantee or a substitute for representative performance and quality testing.

## Features
- Five priority industries and five business functions, with a 25-use-case matrix and additional industry options.
- Input, visible output, cache read, cache write and reasoning token accounting, with replacement/add-on cache write billing and editable tariffs.
- Monthly model calls, token demand, peak RPM/throughput requirements and cost calculations.
- Initial model and GPU catalog, estimated decoder weights and KV cache, hardware screening and user-entered system RAM component budgets.
- User-entered latency and capacity benchmark comparison.
- Local scenario persistence in the browser and JSON export.

## Run locally
Open index.html in your browser. The app is static and needs no back end or API key. For automated calculation checks, use Node.js 18+ and run `npm test`.

## Deployment
The files at the root are a static website. Import this repository into Vercel as a static project with its root as the site output; no application build or secrets are required. Follow the provider's current deployment UI and verify the resulting public URL.

## Sources and assumptions
The app contains links to model cards, NVIDIA hardware specifications, McKinsey reports and vLLM benchmark documentation. Workload defaults, prices and RAM components are illustrative and must be replaced with actual inputs. The dataset contains only a small starter set of text model/GPU combinations. Memory fit does not ensure latency, quality, software support or high availability.

## Vibe coding process
Implemented with ChatGPT through iterative natural-language requirements, generated HTML/CSS/JavaScript, calculation tests and browser QA. No manual coding by the student was required for this initial implementation.

## Academic submission status
- Application name and description: ready.
- AI tool used: ChatGPT.
- Source code: [GitHub repository](https://github.com/azinbohlool-svg/ai-cost-studio).
- Vercel URL: pending account connection and deployment.
- Existing development preview: verified in ChatGPT Sites (private); not the required public Vercel deployment.

## Improvements required next
Expand verified benchmark and model records, test quality and Persian-language capability, validate workload assumptions, add explicit provider pricing and full TCO, and confirm the public deployment.
