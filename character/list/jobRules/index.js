import JOB_RULES from "../../../schema/job.js";
export default function getJobsInfo(fastify) {
	fastify.get("/jobs/list", async function handler(request, reply) {
		return { JOB_RULES };
	});
}
