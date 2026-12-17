import { notFound, redirect } from "next/navigation";

import { auth } from "@/auth";
import { ListingForm } from "@/components/listing-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { updateListing } from "@/lib/actions/listings";
import { db } from "@/lib/db";

export default async function EditListingPage(props: PageProps<"/listings/[id]/edit">) {
  const { id } = await props.params;
  const session = await auth();
  if (!session?.user) redirect("/login");

  const listing = await db.listing.findUnique({ where: { id } });
  if (!listing) notFound();
  if (listing.ownerId !== session.user.id) redirect(`/listings/${id}`);

  return (
    <div className="mx-auto max-w-lg">
      <Card>
        <CardHeader>
          <CardTitle as="h1">Edit listing</CardTitle>
        </CardHeader>
        <CardContent>
          <ListingForm
            action={updateListing.bind(null, id)}
            defaults={listing}
            submitLabel="Save changes"
          />
        </CardContent>
      </Card>
    </div>
  );
}
