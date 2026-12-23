import { home } from "@/components/live";
export const dynamicParams = false;
const page = home("en");
export const generateStaticParams = page.generateStaticParams;
export const generateMetadata = page.generateMetadata;
export default page.Page;
