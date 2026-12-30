import { createLegalUpcomingPage } from "@/components/policy/upcoming-page";

const page = createLegalUpcomingPage("location", "ko");

export const { generateMetadata } = page;
export default page.Page;
