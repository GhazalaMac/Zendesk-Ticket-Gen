import { useState, useCallback } from "react";
// Updated imports for React Router v7
import { useActionData, useSubmit, useNavigate, data as json } from "react-router";
import {
    Page,
    Layout,
    Card,
    Form,
    FormLayout,
    TextField,
    Button,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";
import db from "../db.server";

export const loader = async ({ request }) => {
    await authenticate.admin(request);
    return null;
};

export const action = async ({ request }) => {
    // We use the Shopify redirect helper to escape the admin iframe safely
    const { session, redirect } = await authenticate.admin(request);
    const formData = await request.formData();

    const title = formData.get("title");
    const description = formData.get("description");

    if (!title || !description) {
        return json({ error: "Title and description are required" }, { status: 400 });
    }

    // Save to your database as per the Task Overview
    await db.ticket.create({
        data: {
            title,
            description,
            shop: session.shop,
            status: "Pending", // Default value required by assessment
        },
    });

    // Use the redirect from authenticate.admin
    return redirect("/app");
};

export default function CreateTicket() {
    const actionData = useActionData();
    const submit = useSubmit();
    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    const handleSubmit = useCallback(() => {
        submit({ title, description }, { method: "post" });
    }, [title, description, submit]);

    return (
        <Page
            backAction={{ content: "Dashboard", url: "/app" }}
            title="Create new ticket"
        >
            <Layout>
                <Layout.Section>
                    <Card>
                        <Form onSubmit={handleSubmit}>
                            <FormLayout>
                                <TextField
                                    label="Title"
                                    value={title}
                                    onChange={setTitle}
                                    autoComplete="off"
                                    error={actionData?.error}
                                />
                                <TextField
                                    label="Description"
                                    value={description}
                                    onChange={setDescription}
                                    multiline={4}
                                    autoComplete="off"
                                />
                                <Button submit variant="primary">Submit</Button>
                            </FormLayout>
                        </Form>
                    </Card>
                </Layout.Section>
            </Layout>
        </Page>
    );
}