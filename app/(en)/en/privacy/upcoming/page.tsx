import { createLegalUpcomingPage } from "@/components/policy/upcoming-page";

const page = createLegalUpcomingPage("privacy", "en");

export const { generateMetadata } = page;
export default page.Page;
