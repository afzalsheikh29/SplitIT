import React from "react";
import { useQuery } from "@tanstack/react-query";
import Layout from "../components/layout/Layout";
import Card from "../components/common/Card";
import { useAuth } from "../context/AuthContext";
import { 
  ClockIcon, 
  ArrowTrendingUpIcon, 
  ArrowTrendingDownIcon,
  CalendarIcon,
  BellAlertIcon
} from "@heroicons/react/24/outline";

interface Event {
  id: string;
  type: 'income' | 'expense' | 'alert' | 'recurring';
  title: string;
  description: string;
  amount?: number;
  date: string;
  category: string;
  status: string;
}

const Events: React.FC = () => {
  const { user } = useAuth();

  // Fetch events - replace with your actual API call
  const { data: eventsData, isLoading } = useQuery({
    queryKey: ["events", user?.id],
    queryFn: async () => {
      // Replace with your actual API call
      // const response = await eventsAPI.getEvents(user!.id);
      // return response;
      
      // Mock data for demonstration
      return [
        {
          id: "1",
          type: "recurring",
          title: "Upcoming: Monthly Salary",
          description: "Recurring income expected",
          amount: 2500.00,
          date: "2025-12-01T05:30:00",
          category: "Salary",
          status: "recurring"
        },
        {
          id: "2",
          type: "expense",
          title: "Expense: Rent",
          description: "Monthly rent payment",
          amount: -1000.00,
          date: "2025-11-07T05:30:00",
          category: "Rent",
          status: "transaction"
        },
        {
          id: "3",
          type: "income",
          title: "Income: Salary",
          description: "Monthly salary",
          amount: 2500.00,
          date: "2025-11-06T05:30:00",
          category: "Salary",
          status: "transaction"
        },
        {
          id: "4",
          type: "alert",
          title: "Budget Alert",
          description: "You have exceeded your food budget this month",
          date: "2025-11-06T05:30:00",
          category: "Food",
          status: "alert"
        },
        {
          id: "5",
          type: "income",
          title: "Income: Freelance",
          description: "Website project payment",
          amount: 800.00,
          date: "2025-11-05T05:30:00",
          category: "Freelance",
          status: "transaction"
        },
        {
          id: "6",
          type: "expense",
          title: "Expense: Food",
          description: "Groceries",
          amount: -250.00,
          date: "2025-11-04T05:30:00",
          category: "Food",
          status: "transaction"
        },
        {
          id: "7",
          type: "expense",
          title: "Expense: Utilities",
          description: "Electricity bill",
          amount: -150.00,
          date: "2025-11-03T05:30:00",
          category: "Utilities",
          status: "transaction"
        }
      ];
    },
    enabled: !!user?.id,
  });

  const events = Array.isArray(eventsData) ? eventsData : [];

  // Calculate stats
  const totalEvents = events.length;
  const recentTransactions = events.filter(e => e.status === "transaction").length;
  const upcomingEvents = events.filter(e => e.status === "recurring").length;

  // Get icon based on event type
  const getEventIcon = (type: string, status: string) => {
    if (status === "recurring") {
      return (
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
          <ClockIcon className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
        </div>
      );
    }
    
    if (status === "alert") {
      return (
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-yellow-100 flex items-center justify-center flex-shrink-0">
          <CalendarIcon className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-600" />
        </div>
      );
    }

    if (type === "income") {
      return (
        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
          <ArrowTrendingUpIcon className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
        </div>
      );
    }

    return (
      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
        <ArrowTrendingDownIcon className="h-4 w-4 sm:h-5 sm:w-5 text-red-600" />
      </div>
    );
  };

  // Format date for mobile and desktop
  const formatDate = (dateString: string, isMobile: boolean = false) => {
    const date = new Date(dateString);
    
    if (isMobile) {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    }
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: '2-digit', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Format amount
  const formatAmount = (amount: number | undefined) => {
    if (!amount) return null;
    const formatted = Math.abs(amount).toFixed(2);
    const sign = amount >= 0 ? '+' : '-';
    const color = amount >= 0 ? 'text-green-600' : 'text-red-600';
    return (
      <span className={`font-medium ${color} text-sm sm:text-base`}>
        {sign}${formatted}
      </span>
    );
  };

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'recurring':
        return 'bg-blue-100 text-blue-800';
      case 'alert':
        return 'bg-yellow-100 text-yellow-800';
      case 'transaction':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Layout>
      <div className="space-y-4 md:space-y-6 px-4 sm:px-6 lg:px-0">
        {/* Header */}
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Activity Events</h1>
          <p className="text-sm text-gray-500 mt-1">
            Track all your financial activities, upcoming transactions, and system alerts in one place.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          <Card className="p-4 md:p-6">
            <p className="text-sm font-medium text-gray-600">Total Events</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{totalEvents}</p>
          </Card>

          <Card className="p-4 md:p-6">
            <p className="text-sm font-medium text-gray-600">Recent Transactions</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{recentTransactions}</p>
          </Card>

          <Card className="p-4 md:p-6">
            <p className="text-sm font-medium text-gray-600">Upcoming Events</p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">{upcomingEvents}</p>
          </Card>
        </div>

        {/* Activity Timeline */}
        <Card className="p-4 md:p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4 md:mb-6">Activity Timeline</h2>

          {isLoading ? (
            <div className="text-center py-8 text-gray-500">Loading events...</div>
          ) : events.length > 0 ? (
            <div className="space-y-3 md:space-y-4">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-start p-3 md:p-4 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
                >
                  {/* Icon */}
                  {getEventIcon(event.type, event.status)}
                  
                  {/* Content - Mobile Layout */}
                  <div className="flex-1 min-w-0 ml-3 md:ml-4">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        {/* Header with title and status */}
                        <div className="flex flex-col xs:flex-row xs:items-center gap-2 mb-1">
                          <h3 className="text-sm font-medium text-gray-900 truncate">
                            {event.title}
                          </h3>
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(event.status)} flex-shrink-0`}>
                            {event.status}
                          </span>
                        </div>
                        
                        {/* Description */}
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {event.description}
                        </p>
                        
                        {/* Mobile Date */}
                        <p className="text-xs text-gray-500 md:hidden">
                          {formatDate(event.date, true)}
                        </p>
                      </div>

                      {/* Amount and Desktop Date */}
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        {formatAmount(event.amount)}
                        {/* Desktop Date */}
                        <p className="text-xs text-gray-500 hidden md:block">
                          {formatDate(event.date)}
                        </p>
                      </div>
                    </div>

                    {/* Category - Mobile only */}
                    <div className="flex items-center gap-2 mt-2 md:hidden">
                      <span className="text-xs text-gray-500">Category:</span>
                      <span className="text-xs font-medium text-gray-700">{event.category}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No events to display
            </div>
          )}
        </Card>

        {/* Alternative Mobile View - Timeline Style */}
        <div className="block md:hidden">
          <Card className="p-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              {events.slice(0, 3).map((event, index) => (
                <div key={event.id} className="flex items-start space-x-3">
                  {/* Timeline line */}
                  {index < events.slice(0, 3).length - 1 && (
                    <div className="absolute left-5 top-8 w-0.5 h-8 bg-gray-200 ml-4"></div>
                  )}
                  
                  {/* Icon */}
                  <div className="relative z-10 flex-shrink-0">
                    {getEventIcon(event.type, event.status)}
                  </div>
                  
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="text-sm font-medium text-gray-900 truncate">
                        {event.title}
                      </h4>
                      {formatAmount(event.amount)}
                    </div>
                    <p className="text-xs text-gray-600 mb-1 line-clamp-2">
                      {event.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>{event.category}</span>
                      <span>{formatDate(event.date, true)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Events;