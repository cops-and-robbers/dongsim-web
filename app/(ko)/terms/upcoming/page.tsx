import { createLegalUpcomingPage } from "@/components/policy/upcoming-page";

const page = createLegalUpcomingPage("terms", "ko");

export const { generateMetadata } = page;
export default page.Page;
