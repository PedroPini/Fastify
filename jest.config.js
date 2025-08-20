export default {
	testEnvironment: "node",
	transformIgnorePatterns: ["node_modules/(?!(.*\\.mjs$))"],
	testMatch: ["**/__tests__/**/*.test.js", "**/?(*.)+(spec|test).js"],
	collectCoverageFrom: [
		"character/**/*.js",
		"schema/**/*.js",
		"!**/node_modules/**",
		"!**/__tests__/**",
	],
	coverageDirectory: "coverage",
	coverageReporters: ["text", "lcov", "html"],
};
