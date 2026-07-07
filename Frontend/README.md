# Green Mantis - Quantum State Validator

**Advanced Quantum State Validation & Bloch Sphere Visualization Platform**

## 🎯 Project Overview

Green Mantis is a comprehensive quantum state validation platform designed for monitoring and analyzing Quantum Random Number Generators (QRNGs). The platform provides real-time validation, interactive 3D Bloch sphere visualization, and statistical analysis to ensure the integrity of quantum systems used in cryptographic applications.

## 👥 Team

- **Thirukumaran** - Team Lead
- **Divya Sri** - Developer
- **Mhadhurra** - Developer
- **Vishaal** - Developer

## ✨ Features

### 🔬 Qubit Validator
- Real-time complex amplitude parsing (supports formats: `0.5`, `0.5i`, `0.5+0.3i`)
- Automatic normalization with validation
- Bloch sphere angle computation (θ, φ)
- Probability calculations (|α|², |β|²)
- Global phase tracking
- Export functionality (PNG snapshots, HTML reports)

### 📊 Interactive Visualizations
- **3D Bloch Sphere**: Fully interactive with orbital controls (drag to rotate, scroll to zoom)
- **2D Projection**: XZ plane projection for quick reference
- Real-time state vector mapping
- Axis labels and quantum state poles (|0⟩, |1⟩)

### 📈 Analytics Dashboard
- Statistical tracking of quantum states
- Pauli expectation values (⟨X⟩, ⟨Y⟩, ⟨Z⟩) visualization
- Normalization and fidelity trend analysis
- Historical state tracking with timestamps
- Comprehensive report generation (JSON export)
- Fidelity to |0⟩ state computation

### 🎨 Professional UI/UX
- Clean, formal hackathon-ready design
- Green Mantis brand theming
- Light/dark mode toggle
- Fully responsive layout
- Keyboard accessible
- Interactive tutorial modal
- Toast notifications for user feedback

## 🛠️ Technology Stack

- **Frontend Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **3D Visualization**: React Three Fiber + Three.js + Drei
- **Charts**: Recharts
- **Export**: html2canvas
- **Routing**: React Router v6

## 📦 Installation & Setup

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Local Development

```bash
# Clone the repository
git clone <your-repo-url>
cd green-mantis

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The app will be available at `http://localhost:8080`

## 🚀 Deployment to Vercel

### Method 1: Git Integration (Recommended)

1. Push your code to GitHub:
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. Go to [Vercel Dashboard](https://vercel.com/dashboard)

3. Click "New Project" → Import your GitHub repository

4. Vercel will auto-detect the Vite configuration

5. Click "Deploy" (no build configuration needed)

### Method 2: Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to production
vercel --prod
```

### Build Configuration

Vercel automatically detects Vite projects. Default settings:
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

No additional configuration required!

## 📖 Usage Guide

### Validating Quantum States

1. Navigate to **Qubit Validator** page
2. Enter complex amplitudes for α and β:
   - Formats: `0.707`, `0.5+0.5i`, `i`, `-0.3i`
3. Click **Validate** to check normalization
4. Use **Normalize** button to auto-correct if needed
5. View real-time 3D Bloch sphere visualization
6. Export results as PNG or HTML report

### Dashboard Analytics

1. Navigate to **Dashboard** page
2. View statistical summary cards
3. Analyze Pauli expectation value charts
4. Review normalization/fidelity trends
5. Browse validation history
6. Export comprehensive JSON reports

### Keyboard Shortcuts

- `?` - Open tutorial modal
- `Esc` - Close modals
- Theme toggle in navigation bar

## 🧮 Quantum Mathematics

### State Representation
```
|ψ⟩ = α|0⟩ + β|1⟩
```

### Normalization Condition
```
|α|² + |β|² = 1
```

### Bloch Sphere Coordinates
```
θ = 2 * arccos(√|α|²)
φ = arg(β) - arg(α)
```

### Bloch Vector
```
x = sin(θ) * cos(φ)
y = sin(θ) * sin(φ)
z = cos(θ)
```

### Pauli Expectation Values
```
⟨X⟩ = 2 * Re(α* * β)
⟨Y⟩ = 2 * Im(α* * β)
⟨Z⟩ = |α|² - |β|²
```

## 📁 Project Structure

```
green-mantis/
├── src/
│   ├── components/
│   │   ├── ui/              # shadcn components
│   │   ├── Navigation.tsx   # Main navigation
│   │   ├── TeamBlock.tsx    # Team member display
│   │   ├── TutorialModal.tsx
│   │   ├── BlochSphere3D.tsx
│   │   └── BlochSphere2D.tsx
│   ├── pages/
│   │   ├── Home.tsx
│   │   ├── Problem.tsx
│   │   ├── QubitValidator.tsx
│   │   ├── Dashboard.tsx
│   │   └── NotFound.tsx
│   ├── types/
│   │   └── quantum.ts       # TypeScript interfaces
│   ├── utils/
│   │   └── quantumMath.ts   # Quantum calculations
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── public/
├── index.html
├── package.json
├── tailwind.config.ts
├── vite.config.ts
└── README.md
```

## 🔍 Code Highlights for Judges

### Quantum Mathematics Implementation
See `src/utils/quantumMath.ts` for:
- Complex number parsing with multiple format support
- Normalization algorithms
- Bloch sphere coordinate transformations
- Statistical computations

### 3D Visualization
Check `src/components/BlochSphere3D.tsx`:
- Three.js integration via React Three Fiber
- Interactive orbital controls
- Real-time state vector rendering

### State Management
Local storage for persistent history:
- Quantum state snapshots
- Statistical tracking
- Export capabilities

## 🎓 Educational Resources

The platform includes:
- Interactive tutorial modal explaining quantum concepts
- Tooltips for technical terms (θ, φ, fidelity)
- Format hints for complex number input
- Real-time validation feedback

## 🐛 Known Limitations

- Client-side only (no backend/database)
- Limited to single-qubit systems
- Export bundle as separate files (PNG + JSON) rather than ZIP

## 🔮 Future Enhancements

- Multi-qubit state validation
- Quantum gate simulation
- Real-time QRNG integration
- Advanced statistical tests (NIST suite)
- Collaborative features with backend
- Machine learning anomaly detection

## 📄 License

This project is created for hackathon purposes by the Green Mantis team.

## 🤝 Contributing

This is a hackathon project. For questions or feedback, contact the team leads.

## 📞 Contact

- **Project URL**: https://lovable.dev/projects/495b91c5-e011-40bb-926a-cea5227fd6ef
- **Team Lead**: Thirukumaran

---

**Built with ❤️ by Green Mantis Team**

*Empowering quantum computing security through advanced visualization and validation*
