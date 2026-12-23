import { cardPage } from "@/components/live";
export const dynamicParams = false;
const page = cardPage("th");
export const generateStaticParams = page.generateStaticParams;
export const generateMetadata = page.generateMetadata;
export default page.Page;
