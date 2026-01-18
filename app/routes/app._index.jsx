import { useLoaderData, useNavigate, data as json } from "react-router";
import {
  Page,
  Layout,
  Card,
  IndexTable,
  useIndexResourceState,
  Text,
  Badge,
  EmptyState,
  Button
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const loader = async ({ request }) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;

  // Check if tickets exist
  const count = await db.ticket.count({ where: { shop } });

  if (count === 0) {
    // Generate dummy tickets
    const dummyTickets = Array.from({ length: 10 }).map((_, i) => ({
      title: `Sample Ticket #${i + 1}`,
      description: "This is a dummy ticket description for demonstration purposes.",
      status: i % 3 === 0 ? "Pending" : i % 3 === 1 ? "Closed" : "Answered",
      shop,
      createdAt: new Date(Date.now() - Math.random() * 10000000000), // Random past date
    }));

    // Use transaction to ensure all are created
    await db.$transaction(
      dummyTickets.map(data => db.ticket.create({ data }))
    );
  }

  // Fetch tickets for the current shop from the database
  const tickets = await db.ticket.findMany({
    where: { shop },
    orderBy: { createdAt: "desc" },
  });

  return json({ tickets });
};

export default function Index() {
  const { tickets } = useLoaderData();
  const navigate = useNavigate();

  const resourceName = {
    singular: "ticket",
    plural: "tickets",
  };

  const { selectedResources, allResourcesSelected, handleSelectionChange } =
    useIndexResourceState(tickets);

  const rowMarkup = tickets.map(
    ({ id, title, status, createdAt }, index) => (
      <IndexTable.Row
        id={id.toString()}
        key={id}
        position={index}
        onClick={() => navigate(`/app/ticket/${id}`)}
      >
        <IndexTable.Cell>
          <Text variant="bodyMd" fontWeight="bold" as="span">
            #{id}
          </Text>
        </IndexTable.Cell>
        <IndexTable.Cell>{title}</IndexTable.Cell>
        <IndexTable.Cell>
          <Badge tone={
            status === "Pending" ? "attention" :
              status === "Closed" ? "critical" :
                "success"
          }>
            {status}
          </Badge>
        </IndexTable.Cell>
        <IndexTable.Cell>
          {new Date(createdAt).toLocaleDateString()}
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Button variant="plain" onClick={(e) => {
            e.stopPropagation();
            navigate(`/app/ticket/${id}`);
          }}>
            View Ticket
          </Button>
        </IndexTable.Cell>
      </IndexTable.Row>
    ),
  );

  return (
    <Page
      title="Zendesk Ticket Generator"
      primaryAction={{
        content: "Create Ticket",
        // Updated to match your file: app.new-ticket.jsx
        onAction: () => navigate("/app/new-ticket"),
        tone: "success",
      }}
    >
      <Layout>
        <Layout.Section>
          <Card padding="0">
            {tickets.length === 0 ? (
              <EmptyState
                heading="No tickets found"
                action={{
                  content: 'Create Ticket',
                  onAction: () => navigate("/app/new-ticket"),
                }}
                image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
              >
                <p>Create a new ticket to get started with your management system.</p>
              </EmptyState>
            ) : (
              <IndexTable
                resourceName={resourceName}
                itemCount={tickets.length}
                selectable={false} // Keeping it simple for the assessment
                headings={[
                  { title: "No #" },
                  { title: "Inquiry" },
                  { title: "Status" },
                  { title: "Date" },
                  { title: "Action" },
                ]}
              >
                {rowMarkup}
              </IndexTable>
            )}
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}