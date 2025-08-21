import JOB_RULES from "../../../schema/job.js";

/**
 * Creates a job rules information endpoint
 * @param {import('fastify').FastifyInstance} fastify - The Fastify instance
 * @returns {void}
 */
export default function getJobsInfo(fastify) {
	/**
	 * Job rules endpoint handler - retrieves information about all available job classes and their stats
	 * @param {import('fastify').FastifyRequest} request - The request object
	 * @param {import('fastify').FastifyReply} reply - The reply object
	 * @returns {Promise<Object>} Object containing all job rules and their associated statistics
	 * @returns {Object} returns.JOB_RULES - Complete job rules configuration with stats for each job class
	 */
	fastify.get("/jobs/list", async function handler(request, reply) {
		return { JOB_RULES };
	});
}
