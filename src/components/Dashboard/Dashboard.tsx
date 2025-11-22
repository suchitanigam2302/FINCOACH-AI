import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { 
  transactionsAPI, 
  agentAPI, 
  profileAPI 
} from '@/services/api';
import { getUser, logout } from '@/utils/auth';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet, 
  Target, 
  AlertTriangle, 
  MessageCircle, 
  Plus, 
  Bell,
  LogOut,
  User,
  BarChart3
} from 'lucide-react';

interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  netAmount: number;
  period: number;
}

interface Risk {
  type: string;
  severity: string;
  title: string;
  description: string;
}

interface Recommendation {
  type: string;
  priority: string;
  title: string;
  actions: string[];
  expectedImpact: string;
}

interface Nudge {
  id: string;
  title: string;
  body: string;
  status: string;
  createdAt: string;
}

export default function Dashboard() {
  const [summary, setSummary] = useState<FinancialSummary | null>(null);
  const [analysis, setAnalysis] = useState<any>(null);
  const [nudges, setNudges] = useState<Nudge[]>([]);
  const [loading, setLoading] = useState(true);
  
  const user = getUser();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load transaction summary
      const summaryResponse = await transactionsAPI.getSummary(30);
      setSummary(summaryResponse.data);

      // Load financial analysis
      const analysisResponse = await agentAPI.analyze();
      setAnalysis(analysisResponse.data);

      // Load nudges
      const nudgesResponse = await agentAPI.getNudges('unread');
      setNudges(nudgesResponse.data.nudges);

    } catch (error: any) {
      console.error('Dashboard load error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateNudges = async () => {
    try {
      await agentAPI.generateNudges();
      toast.success('New insights generated!');
      loadDashboardData();
    } catch (error) {
      toast.error('Failed to generate insights');
    }
  };

  const markNudgeRead = async (nudgeId: string) => {
    try {
      await agentAPI.markNudgeRead(nudgeId);
      setNudges(nudges.filter(n => n.id !== nudgeId));
    } catch (error) {
      toast.error('Failed to mark nudge as read');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your financial dashboard...</p>
        </div>
      </div>
    );
  }

  const risks = analysis?.risks || [];
  const recommendations = analysis?.recommendations || [];
  const highPriorityRisks = risks.filter((r: Risk) => r.severity === 'high');

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                FINCOACH AI
              </h1>
              <Separator orientation="vertical" className="h-6" />
              <span className="text-gray-600">Welcome back, {user?.name || 'User'}!</span>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={handleGenerateNudges}>
                <Bell className="w-4 h-4 mr-2" />
                Get Insights
              </Button>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Link to="/transactions">
            <Button className="w-full h-16 flex flex-col items-center justify-center space-y-1">
              <Plus className="w-5 h-5" />
              <span className="text-sm">Add Transaction</span>
            </Button>
          </Link>
          
          <Link to="/chat">
            <Button variant="outline" className="w-full h-16 flex flex-col items-center justify-center space-y-1">
              <MessageCircle className="w-5 h-5" />
              <span className="text-sm">Ask AI Coach</span>
            </Button>
          </Link>
          
          <Link to="/transactions">
            <Button variant="outline" className="w-full h-16 flex flex-col items-center justify-center space-y-1">
              <BarChart3 className="w-5 h-5" />
              <span className="text-sm">View Transactions</span>
            </Button>
          </Link>
          
          <Button 
            variant="outline" 
            className="w-full h-16 flex flex-col items-center justify-center space-y-1"
            onClick={loadDashboardData}
          >
            <Target className="w-5 h-5" />
            <span className="text-sm">Refresh Data</span>
          </Button>
        </div>

        {/* Financial Summary */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Income</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">₹{summary.totalIncome.toFixed(0)}</div>
                <p className="text-xs text-muted-foreground">Last {summary.period} days</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                <TrendingDown className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">₹{summary.totalExpenses.toFixed(0)}</div>
                <p className="text-xs text-muted-foreground">Last {summary.period} days</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Net Amount</CardTitle>
                <Wallet className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${summary.netAmount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  ₹{summary.netAmount.toFixed(0)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {summary.netAmount >= 0 ? 'Surplus' : 'Deficit'}
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Risks & Alerts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
                <span>Financial Risks</span>
              </CardTitle>
              <CardDescription>
                Issues that need your immediate attention
              </CardDescription>
            </CardHeader>
            <CardContent>
              {risks.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-green-600 mb-2">🎉</div>
                  <p className="text-gray-600">No major risks detected!</p>
                  <p className="text-sm text-gray-500">Your finances look stable.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {risks.map((risk: Risk, index: number) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium">{risk.title}</h4>
                        <Badge variant={risk.severity === 'high' ? 'destructive' : 'secondary'}>
                          {risk.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{risk.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Target className="w-5 h-5 text-blue-600" />
                <span>AI Recommendations</span>
              </CardTitle>
              <CardDescription>
                Personalized action plans to improve your finances
              </CardDescription>
            </CardHeader>
            <CardContent>
              {recommendations.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-gray-600">No recommendations available</p>
                  <p className="text-sm text-gray-500">Add more transactions to get personalized advice.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {recommendations.slice(0, 2).map((rec: Recommendation, index: number) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between mb-2">
                        <h4 className="font-medium">{rec.title}</h4>
                        <Badge variant={rec.priority === 'high' ? 'default' : 'secondary'}>
                          {rec.priority}
                        </Badge>
                      </div>
                      <ul className="text-sm text-gray-600 space-y-1 mb-2">
                        {rec.actions.slice(0, 2).map((action, i) => (
                          <li key={i} className="flex items-start space-x-2">
                            <span className="text-blue-600">•</span>
                            <span>{action}</span>
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs text-green-600 font-medium">
                        Expected: {rec.expectedImpact}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Nudges */}
        {nudges.length > 0 && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Bell className="w-5 h-5 text-purple-600" />
                <span>Recent Insights</span>
              </CardTitle>
              <CardDescription>
                Proactive notifications from your AI coach
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {nudges.slice(0, 3).map((nudge) => (
                  <div key={nudge.id} className="flex items-start justify-between p-3 bg-purple-50 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium text-purple-900">{nudge.title}</h4>
                      <p className="text-sm text-purple-700">{nudge.body}</p>
                    </div>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => markNudgeRead(nudge.id)}
                    >
                      ✕
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}