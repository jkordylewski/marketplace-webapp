import { ListingCard } from "@/components/listing-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getListings } from "@/lib/listings-data";
import { listingCategories } from "@/lib/schemas";

export default async function HomePage(props: PageProps<"/">) {
  const searchParams = await props.searchParams;
  const q = typeof searchParams.q === "string" ? searchParams.q : undefined;
  const category =
    typeof searchParams.category === "string" ? searchParams.category : undefined;
  const location =
    typeof searchParams.location === "string" ? searchParams.location : undefined;

  const listings = await getListings({ q, category, location });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="sr-only">Nearby — browse local listings</h1>
      <form className="flex flex-wrap gap-2" action="/">
        <Input
          name="q"
          aria-label="Search listings"
          placeholder="Search listings..."
          defaultValue={q}
          className="max-w-xs"
        />
        <Input
          name="location"
          aria-label="Location"
          placeholder="Location"
          defaultValue={location}
          className="max-w-[160px]"
        />
        <Select name="category" defaultValue={category}>
          <SelectTrigger aria-label="Category" className="w-[160px]">
            <SelectValue placeholder="Any category" />
          </SelectTrigger>
          <SelectContent>
            {listingCategories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button type="submit">Search</Button>
      </form>

      {listings.length === 0 ? (
        <p className="text-muted-foreground">No listings match your search yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {listings.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </div>
      )}
    </div>
  );
}
