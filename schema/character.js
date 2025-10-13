import * as z from "zod";

const JobEnum = {
	Warrior: "Warrior",
	Thief: "Thief",
	Mage: "Mage",
};

export const Character = z.object({
	name: z
		.string()
		.regex(/^[A-Za-z_]+$/, "Name must only contain letters or underscores")
		.min(4, "Name must be at least 4 characters long")
		.max(15, "Name must be at most 15 characters long"),
	job: z.enum(JobEnum),
});

