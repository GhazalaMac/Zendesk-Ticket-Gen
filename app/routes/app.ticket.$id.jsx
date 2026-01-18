import { useLoaderData, data as json } from "react-router";
import {
    Page,
    Layout,
    Card,
    Text,
    Badge,
    BlockStack,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const loader = async ({ request, params }) => {
    // Authenticate the request with Shopify
    const { session } = await authenticate.admin(request);
    const { id } = params;

    if (!id) {
        throw json("Ticket ID missing", { status: 404 });
    }

    // Fetch the ticket ensuring it belongs to the current shop
    const ticket = await db.ticket.findFirst({
        where: {
            id: parseInt(id),
            shop: session.shop,
        },
    });

    if (!ticket) {
        throw json("Ticket not found", { status: 404 });
    }

    return json({ ticket });
};

export default function ViewTicket() {
    const { ticket } = useLoaderData();

    return (
        <Page
            backAction={{ content: "Dashboard", url: "/app" }}
            title={`Ticket #${ticket.id}: ${ticket.title}`}
        >
            <Layout>
                <Layout.Section>
                    <Card>
                        <BlockStack gap="400">
                            <Text variant="headingMd" as="h2">{ticket.title}</Text>

                            <BlockStack gap="200">
                                <Text variant="headingSm" as="h3">Status</Text>
                                <div>
                                    <Badge tone={
                                        ticket.status === "Pending" ? "attention" :
                                            ticket.status === "Closed" ? "critical" :
                                                "success"
                                    }>
                                        {ticket.status}
                                    </Badge>
                                </div>
                            </BlockStack>

                            <BlockStack gap="200">
                                <Text variant="headingSm" as="h3">Description</Text>
                                <Text as="p">{ticket.description}</Text>
                            </BlockStack>

                            <BlockStack gap="200">
                                <Text variant="headingSm" as="h3">Created At</Text>
                                <Text as="p" color="subdued">
                                    {new Date(ticket.createdAt).toLocaleString()}
                                </Text>
                            </BlockStack>
                        </BlockStack>
                    </Card>
                </Layout.Section>
            </Layout>
        </Page>
    );
}