import { createLegalUpcomingPage } from "@/components/policy/upcoming-page";

const page = createLegalUpcomingPage("terms", "en");

export const { generateMetadata } = page;
export default page.Page;
