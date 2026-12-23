import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/site-chrome";
import { Home } from "@/components/home";
import { homeHead } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => homeHead("鮮茶道 Presotea | Fresh Bubble Tea in Burnaby, Richmond & Coquitlam, BC"),
  component: () => (
    <Layout>
      <Home />
    </Layout>
  ),
});
