import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TeamBlock } from "@/components/TeamBlock";
import { ParticleBackground } from "@/components/ParticleBackground";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Atom } from "lucide-react";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen gradient-mesh relative">
      <ParticleBackground />
      {/* Hero Section */}
      <section className="py-20 px-4 gradient-background relative z-10">
        <div className="container mx-auto max-w-6xl text-center animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full gradient-hero mb-8">
            <Atom className="w-10 h-10 text-primary-foreground" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">
            Green Mantis
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto">
            Advanced Quantum State Validation & Analysis Platform
          </p>

          <Card className="p-8 mb-12 gradient-card">
            <p className="text-lg leading-relaxed">
              Green Mantis provides real-time quantum state validation and visualization,
              ensuring the integrity of quantum random number generators through
              AI-powered monitoring and comprehensive statistical analysis. Our platform detects
              biases and anomalies in quantum systems, maintaining the security and reliability
              critical for cryptographic applications.
            </p>
          </Card>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button
              size="lg"
              onClick={() => navigate("/problem")}
              className="text-lg gradient-hero hover:opacity-90 transition-opacity"
            >
              Problem & Abstract
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/validator")}
              className="text-lg border-primary text-primary hover:bg-primary hover:text-primary-foreground"
            >
              Start Randomness Validator
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6">Meet the Team</h2>
            <TeamBlock />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-muted/30 relative z-10">
        <div className="container mx-auto max-w-6xl">
          <h2 className="text-3xl font-bold text-center mb-12">Platform Features</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-3">Real-time Validation</h3>
              <p className="text-muted-foreground">
                Instant normalization checking and amplitude validation with automatic correction suggestions.
              </p>
            </Card>
            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-3">3D Visualization</h3>
              <p className="text-muted-foreground">
                Interactive quantum state visualization with real-time mapping and orbital controls for exploration.
              </p>
            </Card>
            <Card className="p-6">
              <h3 className="text-xl font-semibold mb-3">Analytics Dashboard</h3>
              <p className="text-muted-foreground">
                Comprehensive statistics, historical tracking, and exportable reports for documentation.
              </p>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
