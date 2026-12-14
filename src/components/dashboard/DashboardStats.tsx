import {
  CalendarCheckIcon,
  CalendarClockIcon,
  CalendarIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface DashboardStatsProps {
  totalAppointments: number;
  completedAppointments: number;
  upcomingAppointments: number;
}

function DashboardStats({
  totalAppointments,
  completedAppointments,
  upcomingAppointments,
}: DashboardStatsProps) {
  const stats = [
    {
      label: "Total Appointments",
      value: totalAppointments,
      icon: CalendarIcon,
    },
    {
      label: "Upcoming Visits",
      value: upcomingAppointments,
      icon: CalendarClockIcon,
    },
    {
      label: "Completed Visits",
      value: completedAppointments,
      icon: CalendarCheckIcon,
    },
  ];

  return (
    <div className="grid md:grid-cols-3 gap-6 mb-10">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card
            key={stat.label}
            className="bg-gradient-to-br from-card/90 to-card/60 border-border/50 hover:border-primary/30 transition-all duration-300"
          >
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/10 rounded-xl flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}

export default DashboardStats;
