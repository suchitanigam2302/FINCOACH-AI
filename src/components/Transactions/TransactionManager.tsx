import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { transactionsAPI } from '@/services/api';
import { 
  Plus, 
  Upload, 
  TrendingUp, 
  TrendingDown, 
  ArrowLeft,
  Calendar,
  Filter,
  Loader2
} from 'lucide-react';

const transactionSchema = z.object({
  amount: z.string().min(1, 'Amount is required'),
  direction: z.enum(['income', 'expense']),
  category: z.string().min(1, 'Category is required'),
  description: z.string().optional(),
});

const categories = {
  income: ['gig_work', 'salary', 'freelance', 'bonus', 'other_income'],
  expense: ['food', 'transport', 'rent', 'utilities', 'entertainment', 'medical', 'shopping', 'other_expense']
};

const categoryLabels: Record<string, string> = {
  // Income categories
  gig_work: 'Gig Work',
  salary: 'Salary',
  freelance: 'Freelance',
  bonus: 'Bonus',
  other_income: 'Other Income',
  // Expense categories
  food: 'Food & Dining',
  transport: 'Transport',
  rent: 'Rent',
  utilities: 'Utilities',
  entertainment: 'Entertainment',
  medical: 'Medical',
  shopping: 'Shopping',
  other_expense: 'Other Expense',
};

interface Transaction {
  id: string;
  amount: number;
  direction: string;
  category: string;
  description: string;
  timestamp: string;
  source: string;
}

export default function TransactionManager() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState('add');

  const form = useForm({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      amount: '',
      direction: 'expense' as const,
      category: '',
      description: '',
    },
  });

  const direction = form.watch('direction');

  useEffect(() => {
    loadTransactions();
  }, []);

  const loadTransactions = async () => {
    try {
      const response = await transactionsAPI.list({ limit: 20 });
      setTransactions(response.data.transactions);
    } catch (error) {
      toast.error('Failed to load transactions');
    }
  };

  const handleAddTransaction = async (data: z.infer<typeof transactionSchema>) => {
    setLoading(true);
    try {
      await transactionsAPI.add({
        ...data,
        amount: parseFloat(data.amount),
      });
      
      toast.success('Transaction added successfully!');
      form.reset();
      loadTransactions();
      setActiveTab('list');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to add transaction');
    } finally {
      setLoading(false);
    }
  };

  const handleCSVUpload = async () => {
    if (!csvFile) {
      toast.error('Please select a CSV file');
      return;
    }

    setLoading(true);
    try {
      const response = await transactionsAPI.uploadCSV(csvFile);
      toast.success(response.data.message);
      setCsvFile(null);
      loadTransactions();
      setActiveTab('list');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to upload CSV');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link to="/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <Separator orientation="vertical" className="h-6" />
              <h1 className="text-xl font-bold">Transaction Manager</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="add" className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Transaction
            </TabsTrigger>
            <TabsTrigger value="upload" className="flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Upload CSV
            </TabsTrigger>
            <TabsTrigger value="list" className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              View All
            </TabsTrigger>
          </TabsList>

          {/* Add Transaction Tab */}
          <TabsContent value="add">
            <Card>
              <CardHeader>
                <CardTitle>Add New Transaction</CardTitle>
                <CardDescription>
                  Manually add income or expense transactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleAddTransaction)} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="direction"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="income">
                                  <div className="flex items-center space-x-2">
                                    <TrendingUp className="w-4 h-4 text-green-600" />
                                    <span>Income</span>
                                  </div>
                                </SelectItem>
                                <SelectItem value="expense">
                                  <div className="flex items-center space-x-2">
                                    <TrendingDown className="w-4 h-4 text-red-600" />
                                    <span>Expense</span>
                                  </div>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="amount"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Amount (₹)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                step="0.01"
                                placeholder="0.00"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categories[direction].map((category) => (
                                <SelectItem key={category} value={category}>
                                  {categoryLabels[category]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description (Optional)</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Add a note about this transaction"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button type="submit" className="w-full" disabled={loading}>
                      {loading ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Plus className="w-4 h-4 mr-2" />
                      )}
                      Add Transaction
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Upload CSV Tab */}
          <TabsContent value="upload">
            <Card>
              <CardHeader>
                <CardTitle>Upload CSV File</CardTitle>
                <CardDescription>
                  Import multiple transactions from a CSV file
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600">
                        Choose a CSV file with columns: date, amount, direction, category, description
                      </p>
                      <input
                        type="file"
                        accept=".csv"
                        onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                    </div>
                  </div>

                  {csvFile && (
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <span className="text-sm text-blue-700">
                        Selected: {csvFile.name}
                      </span>
                      <Button
                        onClick={() => setCsvFile(null)}
                        variant="ghost"
                        size="sm"
                      >
                        Remove
                      </Button>
                    </div>
                  )}

                  <Button
                    onClick={handleCSVUpload}
                    disabled={!csvFile || loading}
                    className="w-full"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <Upload className="w-4 h-4 mr-2" />
                    )}
                    Upload CSV
                  </Button>

                  <div className="text-xs text-gray-500 space-y-1">
                    <p><strong>CSV Format Example:</strong></p>
                    <p>date,amount,direction,category,description</p>
                    <p>2024-01-15,500,income,gig_work,Swiggy delivery</p>
                    <p>2024-01-15,50,expense,food,Lunch</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Transaction List Tab */}
          <TabsContent value="list">
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>
                  View and manage your transaction history
                </CardDescription>
              </CardHeader>
              <CardContent>
                {transactions.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600">No transactions found</p>
                    <p className="text-sm text-gray-500">Add your first transaction to get started</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex items-center space-x-4">
                          <div className={`p-2 rounded-full ${
                            transaction.direction === 'income' 
                              ? 'bg-green-100 text-green-600' 
                              : 'bg-red-100 text-red-600'
                          }`}>
                            {transaction.direction === 'income' ? (
                              <TrendingUp className="w-4 h-4" />
                            ) : (
                              <TrendingDown className="w-4 h-4" />
                            )}
                          </div>
                          
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">
                                {categoryLabels[transaction.category] || transaction.category}
                              </span>
                              <Badge variant="outline" className="text-xs">
                                {transaction.source}
                              </Badge>
                            </div>
                            {transaction.description && (
                              <p className="text-sm text-gray-600">{transaction.description}</p>
                            )}
                            <p className="text-xs text-gray-500">
                              <Calendar className="w-3 h-3 inline mr-1" />
                              {formatDate(transaction.timestamp)}
                            </p>
                          </div>
                        </div>
                        
                        <div className={`text-lg font-semibold ${
                          transaction.direction === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.direction === 'income' ? '+' : '-'}₹{transaction.amount.toFixed(0)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}