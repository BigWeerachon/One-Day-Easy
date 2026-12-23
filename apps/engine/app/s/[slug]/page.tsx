import { home } from "@/components/live";
export const dynamicParams = false;
const page = home("th");
export const generateStaticParams = page.generateStaticParams;
export const generateMetadata = page.generateMetadata;
export default page.Page;
