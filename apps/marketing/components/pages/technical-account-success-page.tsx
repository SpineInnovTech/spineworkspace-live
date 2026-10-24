import { SolutionStory } from "@/components/solution-story";
import { ROUTE_HERO } from "@/lib/route-content";
export function TechnicalAccountSuccessPage() { return <SolutionStory {...{
  "hero": ROUTE_HERO["/solutions/technical-account-success"],
  "domain": "technical-account-success",
  "steps": [
    {
      "title": "Relate the impact",
      "body": "Connect the technical issue to the customer goal it affects."
    },
    {
      "title": "Investigate with evidence",
      "body": "Keep confirmed facts, hypotheses and open dependencies distinct."
    },
    {
      "title": "Coordinate follow-through",
      "body": "Keep technical resolution and customer communication in view."
    }
  ]
}} />; }
