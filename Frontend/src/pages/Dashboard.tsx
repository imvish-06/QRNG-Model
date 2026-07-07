import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Download, Trash2, Activity } from "lucide-react";
import { QuantumState } from "@/types/quantum";
import { computeFidelityToZero, computeExpectationValues, formatComplex } from "@/utils/quantumMath";
import { toast } from "sonner";

const Dashboard = () => {
  const [history, setHistory] = useState<QuantumState[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const saved = localStorage.getItem("quantumHistory");
    if (saved) {
      const parsed = JSON.parse(saved);
      // Convert timestamp strings back to Date objects
      const withDates = parsed.map((state: any) => ({
        ...state,
        timestamp: new Date(state.timestamp),
      }));
      setHistory(withDates);
    }
  };

  const clearHistory = () => {
    localStorage.removeItem("quantumHistory");
    setHistory([]);
    toast.success("History cleared");
  };

  const exportReport = () => {
    const report = {
      generated: new Date().toISOString(),
      totalStates: history.length,
      states: history.map(state => ({
        timestamp: state.timestamp,
        alpha: formatComplex(state.alpha),
        beta: formatComplex(state.beta),
        norm: state.norm,
        theta: state.theta,
        phi: state.phi,
        probabilities: {
          alpha: state.probAlpha,
          beta: state.probBeta,
        },
        fidelity: computeFidelityToZero(state.alpha, state.beta),
      })),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.download = `quantum-dashboard-${Date.now()}.json`;
    link.href = URL.createObjectURL(blob);
    link.click();

    toast.success("Report exported!");
  };

  const latestState = history[history.length - 1];
  const avgNorm = history.length > 0
    ? history.reduce((sum, s) => sum + s.norm, 0) / history.length
    : 0;
  const latestFidelity = latestState ? computeFidelityToZero(latestState.alpha, latestState.beta) : 0;

  // Prepare chart data
  const expectationData = history.slice(-10).map((state, idx) => {
    const exp = computeExpectationValues(state.alpha, state.beta);
    return {
      name: `S${idx + 1}`,
      X: exp.x,
      Y: exp.y,
      Z: exp.z,
    };
  });

  const normData = history.slice(-20).map((state, idx) => ({
    name: `S${idx + 1}`,
    norm: state.norm,
    fidelity: computeFidelityToZero(state.alpha, state.beta),
  }));

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="container mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold mb-2">Analytics Dashboard</h1>
            <p className="text-muted-foreground">
              Comprehensive quantum state tracking and analysis
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={exportReport} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </Button>
            <Button onClick={clearHistory} variant="destructive">
              <Trash2 className="mr-2 h-4 w-4" />
              Clear History
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-muted-foreground">Latest Norm</h3>
              <Activity className="h-4 w-4 text-primary" />
            </div>
            <p className="text-3xl font-bold">{latestState?.norm.toFixed(6) || "N/A"}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Average: {avgNorm.toFixed(6)}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-muted-foreground">Fidelity to |0⟩</h3>
              <Activity className="h-4 w-4 text-primary" />
            </div>
            <p className="text-3xl font-bold">{latestFidelity.toFixed(4)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Overlap with ground state
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-muted-foreground">Total States</h3>
              <Activity className="h-4 w-4 text-primary" />
            </div>
            <p className="text-3xl font-bold">{history.length}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Validated quantum states
            </p>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Pauli Expectation Values</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={expectationData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[-1, 1]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="X" fill="#ef4444" />
                <Bar dataKey="Y" fill="#10b981" />
                <Bar dataKey="Z" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs text-muted-foreground mt-2">
              Last 10 states - ⟨X⟩, ⟨Y⟩, ⟨Z⟩ expectation values
            </p>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-semibold mb-4">Normalization & Fidelity History</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={normData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 1.1]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="norm" stroke="#10b981" strokeWidth={2} />
                <Line type="monotone" dataKey="fidelity" stroke="#6366f1" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
            <p className="text-xs text-muted-foreground mt-2">
              Last 20 states - Normalization and fidelity trends
            </p>
          </Card>
        </div>

        {/* History Panel */}
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Validation History</h2>
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {history.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No validation history yet. Visit the Qubit Validator to start!
              </p>
            ) : (
              history.slice().reverse().map((state, idx) => (
                <div
                  key={idx}
                  className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-muted/50 rounded-lg gap-2"
                >
                  <div className="flex-1">
                    <p className="font-mono text-sm">
                      α = {formatComplex(state.alpha)}, β = {formatComplex(state.beta)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {state.timestamp.toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Norm:</span>{" "}
                      <span className="font-mono">{state.norm.toFixed(4)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">θ:</span>{" "}
                      <span className="font-mono">{state.theta.toFixed(3)}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">φ:</span>{" "}
                      <span className="font-mono">{state.phi.toFixed(3)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
