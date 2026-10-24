import { SolutionStory } from "@/components/solution-story";
import { ROUTE_HERO } from "@/lib/route-content";
export function AccountSuccessPage() { return <SolutionStory {...{
  "hero": ROUTE_HERO["/solutions/account-success"],
  "domain": "account-success",
  "steps": [
    {
      "title": "Review the account",
      "body": "Connect customer goals, support history and open commitments."
    },
    {
      "title": "Prepare the conversation",
      "body": "Ask your Twin what changed and what needs attention."
    },
    {
      "title": "Keep the commitment",
      "body": "Agree the next owner and carry the decision forward."
    }
  ]
}} />; }
