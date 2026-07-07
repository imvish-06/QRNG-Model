import { Card } from "@/components/ui/card";
import { User } from "lucide-react";

interface TeamMember {
  name: string;
  role: string;
}

const teamMembers: TeamMember[] = [
  { name: "Thirukumaran", role: "Team Lead" },
  { name: "Divya Sri", role: "Developer" },
  { name: "Mhadhurra", role: "Developer" },
  { name: "Vishaal", role: "Developer" },
];

export const TeamBlock = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-5xl">
      {teamMembers.map((member) => (
        <Card key={member.name} className="p-6 text-center hover:shadow-lg transition-shadow">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full gradient-hero flex items-center justify-center">
            <User className="w-10 h-10 text-primary-foreground" />
          </div>
          <h3 className="font-semibold text-lg mb-1">{member.name}</h3>
          <p className="text-sm text-muted-foreground">{member.role}</p>
        </Card>
      ))}
    </div>
  );
};
