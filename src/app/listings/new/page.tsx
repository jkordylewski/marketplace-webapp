import { ListingForm } from "@/components/listing-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createListing } from "@/lib/actions/listings";

export default function NewListingPage() {
  return (
    <div className="mx-auto max-w-lg">
      <Card>
        <CardHeader>
          <CardTitle as="h1">Sell something</CardTitle>
        </CardHeader>
        <CardContent>
          <ListingForm action={createListing} submitLabel="Publish listing" />
        </CardContent>
      </Card>
    </div>
  );
}
