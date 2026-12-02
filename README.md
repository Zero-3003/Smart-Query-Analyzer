# Smart Query Optimizer 🚀
### Autonomous Database Performance Optimization & Relational Normalization Platform

[![FastAPI](https://img.shields.io/badge/Backend-FastAPI%200.110+-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React 18](https://img.shields.io/badge/Frontend-React%2018%20%2B%20TypeScript-61DAFB.svg?logo=react&logoColor=black)](https://react.dev)
[![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC.svg?logo=tailwind-css&logoColor=white)](https://tailwindcss.com)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL%20%2F%20Neon-336791.svg?logo=postgresql&logoColor=white)](https://neon.tech)
[![Docker](https://img.shields.io/badge/Container-Docker%20Compose-2496ED.svg?logo=docker&logoColor=white)](https://www.docker.com)
[![Status](https://img.shields.io/badge/Build-Production%20Ready-emerald.svg)]()

> **Academic Attribution:** Engineered as an innovative **3rd-Year B.Tech RDBMS Mini-Project** and **Production Database Performance Suite**. It embodies a simplified self-driving database optimizer that automatically inspects raw SQL, detects full-table scans, estimates execution cost units, synthesizes single and composite indexes, rewrites non-sargable predicates, checks relational normalization (1NF/2NF/3NF), and compiles downloadable executive PDF audit reports.

---

## 📑 Table of Contents
1. [Key Features](#-key-features)
2. [System Architecture](#-system-architecture)
3. [Technology Stack](#-technology-stack)
4. [Database Schema](#-database-schema)
5. [Optimizer Engines & Theoretical Basis](#-optimizer-engines--theoretical-basis)
6. [Quick Start (Local & Docker)](#-quick-start)
7. [Cloud Deployment (Neon, Render, Vercel)](#-cloud-deployment)
8. [API Endpoints Reference](#-api-endpoints-reference)
9. [B.Tech RDBMS Viva Voce Examination Guide](#-btech-rdbms-viva-voce-examination-guide)

---

## 🌟 Key Features

- **SQL Abstract Syntax Tree (AST) Parser:** Extracts query type (`SELECT`, `UPDATE`, `INSERT`, `DELETE`), tables, columns, multi-table joins, WHERE predicates, GROUP BY, and ORDER BY without live catalog requirements.
- **Rule-Based Performance Analysis Engine:** Detects 10 major performance bottlenecks:
  - `SELECT *` projection overhead & TOAST fetching.
  - Missing `WHERE` clauses (Unbounded Sequential Scan risk).
  - Excessive JOIN operations (> 3 joined relations).
  - Leading wildcard searches (`LIKE '%keyword%'`).
  - Correlated nested subqueries executing in quadratic $O(N \times M)$ time.
  - Non-sargable scalar function wraps (`YEAR(created_at) = 2024`, `LOWER(email) = ...`).
  - Inefficient `OR` conditions invalidating single index range scans.
  - Unbounded `SELECT` queries lacking `LIMIT` clauses.
  - Cartesian products / implicit `CROSS JOIN` combinations.
- **Optimizer Cost & Latency Estimator:** Calibrates against PostgreSQL cost metrics (sequential page cost, random seek cost, CPU tuple cost, and memory buffer spills).
- **Index Recommendation Engine:** Synthesizes `CREATE INDEX` statements for single B-Tree, composite multi-column, GIN trigram, and covering `INCLUDE` indexes with impact scores.
- **Automated Query Rewriter:** Converts non-sargable date/year wrappers to sargable datetime ranges, prunes wildcards to explicit projections, and calculates execution improvement percentages.
- **AI Explanation Engine:** Offline rule-based pedagogical system walking through physical storage engine plans (heap fetches, buffer hits, index seeks).
- **Relational Normalization Checker (1NF / 2NF / 3NF):** Parses functional dependencies, identifies partial and transitive dependencies, and performs lossless 3NF decomposition with PostgreSQL DDL output.
- **PDF Audit Report Generator:** Compiles queries, detected bottlenecks, cost summaries, and index recommendations into formatted PDF reports via ReportLab.
- **Enterprise Dark-Theme UI:** Styled with a Datadog/NeonDB aesthetic featuring glassmorphism, Recharts graphs, and glowing score meters.

---

## 🏗 System Architecture

```mermaid
flowchart TD
    User["Developer / DBA Client"] -->|React 18 + Vite Frontend| UI["Modern Dark Glassmorphic Dashboard"]
    UI -->|Axios / REST API| API["FastAPI Application Server (Port 8000)"]

    subgraph "Core Backend Optimization Pipeline"
        API --> Parser["1. SQL Parser Engine (AST & Tokenizer)"]
        Parser --> Analyzer["2. Performance Analysis Engine (Rule Base)"]
        Analyzer --> CostEst["3. Cost & Latency Estimator"]
        Analyzer --> IndexRec["4. Index Recommendation Engine"]
        Analyzer --> Rewriter["5. Query Rewriter Engine (SARGable Rewrites)"]
        Analyzer --> Explainer["6. AI Storage Explainer (Storage Engine Physics)"]
        API --> Normalizer["7. Normalization Engine (1NF/2NF/3NF & FDs)"]
        API --> PDFGen["8. PDF Audit Report Generator (ReportLab)"]
    end

    subgraph "Persistence Tier"
        API --> DB[("PostgreSQL 15 / Neon Cloud DB / SQLite Fallback")]
        DB --> UsersTbl["users"]
        DB --> HistoryTbl["query_history"]
        DB --> RecsTbl["recommendations"]
        DB --> ReportsTbl["reports"]
    end
```

---

## 🛠 Technology Stack

### Frontend
- **Framework:** React 18 with TypeScript & Vite
- **Styling:** Tailwind CSS (Theme: Background `#0f172a`, Cards `#1e293b`, Primary `#3b82f6`)
- **Visualizations:** Recharts (Line Charts, Donut Charts, Area Charts, Bar Charts)
- **Icons:** Lucide React
- **HTTP Client:** Axios with JWT Bearer Interceptors
- **Routing:** React Router DOM v6

### Backend
- **Framework:** Python FastAPI (Asynchronous ASGI)
- **ORM & Migrations:** SQLAlchemy 2.0 & Alembic
- **SQL Analysis:** `sqlparse` + AST Token Walker & Sargable Regex Pipeline
- **Authentication:** JWT (JSON Web Tokens) with `python-jose` & `passlib[bcrypt]`
- **Validation:** Pydantic v2
- **Document Compilation:** ReportLab PDF Engine

### Database & Deployment
- **Cloud Database:** Neon Serverless PostgreSQL (`sslmode=require`)
- **Local Fallback:** SQLite 3 (Zero setup requirement out-of-the-box)
- **Containerization:** Docker & Docker Compose
- **Hosting Targets:** Vercel (Frontend) + Render (Backend)

---

## 🗄 Database Schema

```mermaid
erDiagram
    users ||--o{ query_history : executes
    users ||--o{ reports : owns
    query_history ||--o{ recommendations : produces
    query_history ||--o{ reports : snapshots

    users {
        int id PK
        string name
        string email UK
        string password_hash
        timestamp created_at
    }

    query_history {
        int id PK
        int user_id FK
        text query_text
        string query_type
        int performance_score
        string performance_category
        float execution_cost
        string complexity
        text optimized_query
        float improvement_pct
        text analysis_json
        timestamp created_at
    }

    recommendations {
        int id PK
        int query_history_id FK
        string recommendation_type
        string target_table
        string target_columns
        text sql_statement
        text reason
        string expected_improvement
        float impact_score
        timestamp created_at
    }

    reports {
        int id PK
        int user_id FK
        int query_history_id FK
        string report_title
        text summary
        text report_data
        string pdf_path
        timestamp created_at
    }
```

---

## 🔬 Optimizer Engines & Theoretical Basis

### 1. Performance Scoring Algorithm
The platform assigns queries a **Performance Score from 0 to 100**:
- **90–100 (Excellent):** Query utilizes SARGable predicates and optimal projections.
- **70–89 (Good):** Minor non-critical optimizations possible.
- **50–69 (Moderate):** High table scan risk or missing join indexes.
- **0–49 (Poor):** Severe anti-patterns (e.g. leading wildcards, Cartesian products).

$$\text{Score} = \max\left(5, \min\left(100, 100 - \sum \text{Rule Penalty}\right)\right)$$

### 2. SARGable (Search Argument Able) Predicate Rewriting
When developers wrap indexed columns in scalar functions (e.g. `YEAR(created_at) = 2024`), the database B-Tree index cannot be traversed because the index stores raw column values, not the evaluated function outputs.
- **Before (Non-SARGable):**
  ```sql
  SELECT * FROM customers WHERE YEAR(created_at) = 2024;
  ```
- **After (SARGable Range Transformation):**
  ```sql
  SELECT id, name, email
  FROM customers
  WHERE created_at >= '2024-01-01' AND created_at < '2025-01-01';
  ```
  *Result:* Converts an exhaustive $O(N)$ sequential heap scan into an $O(\log N)$ index range seek.

### 3. Normalization Engine (1NF $\rightarrow$ 2NF $\rightarrow$ 3NF)
- **1NF:** Ensures scalar atomic values and eliminates multi-valued repeating groups.
- **2NF:** Requires 1NF and guarantees that **no non-prime attribute is partially dependent** on a proper subset of any composite candidate key ($X \subset CK \implies X \not\rightarrow Y$).
- **3NF:** Requires 2NF and ensures that **no non-prime attribute transitively depends** on the candidate key ($X \rightarrow Y \rightarrow Z$). Every determinant must be a candidate key or $Y$ must be a prime attribute.

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+ & npm
- Python 3.11+
- *(Optional)* Docker & Docker Compose

### Option A: Local Development (Instant SQLite Fallback)

#### 1. Start Backend:
```bash
cd backend
python -m venv venv
# On Windows:
.\venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```
*Backend runs on http://127.0.0.1:8000 (Swagger docs available at http://127.0.0.1:8000/docs).*

#### 2. Start Frontend:
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on http://localhost:5173.*

---

### Option B: One-Command Docker Compose

Run the entire stack (PostgreSQL 15 + FastAPI Backend + React Nginx Frontend) with:
```bash
docker-compose up --build
```
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- PostgreSQL: Port 5432

---

## ☁️ Cloud Deployment

### 1. Database (Neon Serverless PostgreSQL)
1. Sign up at [neon.tech](https://neon.tech) and create a PostgreSQL project.
2. Copy the Connection String (URI format):
   ```text
   postgresql://user:password@ep-sample.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```
3. Set `DATABASE_URL` in your backend environment variables. The application automatically initializes tables and creates required indexes on startup.

### 2. Backend (Render)
1. Push this repository to GitHub.
2. In Render Dashboard, create a **Blueprint** and connect this repository's `main` branch.
3. Render reads `render.yaml` to create the backend and its PostgreSQL database. The Blueprint generates a `SECRET_KEY` and wires `DATABASE_URL` to the database.
4. The included free PostgreSQL database expires after 30 days. Upgrade it before expiry to keep it and its data; alternatively, replace the database resource with a persistent Neon connection.

### 3. Frontend (Vercel)
1. Import the repository in [vercel.com](https://vercel.com).
2. Set **Root Directory:** `frontend`.
3. Add Environment Variable:
   - `VITE_API_URL`: *(Your Render backend URL, e.g., `https://smart-query-optimizer.onrender.com`)*
4. Click **Deploy**.

---

## 📡 API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Create user account & return JWT |
| `POST` | `/api/auth/login` | Authenticate user & return JWT |
| `GET` | `/api/auth/profile` | Retrieve authenticated user profile |
| `POST` | `/api/query/analyze` | Parse query, compute score, estimate cost & recommend indexes |
| `GET` | `/api/query/samples` | Fetch benchmark query anti-patterns |
| `GET` | `/api/history` | Filterable query execution audit history |
| `GET` | `/api/history/{id}` | Inspect historical query analysis details |
| `DELETE` | `/api/history/{id}` | Delete historical audit record |
| `POST` | `/api/report/generate` | Generate audit report & compile PDF |
| `GET` | `/api/report/{id}/download` | Stream downloadable PDF report file |
| `POST` | `/api/normalize/check` | Analyze relation & FDs for 1NF, 2NF, 3NF |
| `GET` | `/api/normalize/samples` | Fetch classic relational normalization scenarios |
| `GET` | `/api/analytics/summary` | Telemetry data for dashboard charts |

---

## 🎓 B.Tech RDBMS Viva Voce Examination Guide

Here are 10 foundational questions frequently asked during undergraduate RDBMS capstone examinations, along with answers demonstrated by this project:

#### Q1: Why is `SELECT *` considered a severe database anti-pattern in production?
> **Answer:** `SELECT *` forces the storage engine to fetch every column, including off-page overflow storage (such as PostgreSQL TOAST tables for large text/BLOB attributes). This inflates memory usage in the Shared Buffer pool, increases network socket transmission volume, and prevents the optimizer from executing **Index-Only Scans** (where queries are satisfied entirely from the B-Tree index pages without touching heap tables).

#### Q2: Why does a query with `LIKE '%keyword%'` cause a full table scan even if the column is indexed?
> **Answer:** Standard B-Tree indexes sort keys alphabetically from left to right (lexicographical order). When a leading wildcard `%` is used, the prefix is unknown, preventing the optimizer from bounding search bounds in the B-Tree root-to-leaf traversal. To fix this, we recommend PostgreSQL `pg_trgm` GIN (Generalized Inverted Index) trigram indexes, which decompose text into 3-character substrings.

#### Q3: What is a "SARGable" predicate and why does `YEAR(date_col) = 2024` break it?
> **Answer:** "SARGable" stands for **Search Argument Able**. A predicate is SARGable if the database engine can directly exploit an index range seek. When a column is wrapped in a scalar function (e.g. `YEAR()`), the database must evaluate that function row-by-row across every record ($O(N)$ sequential scan). Rewriting it to `date_col >= '2024-01-01' AND date_col < '2025-01-01'` makes the argument sargable.

#### Q4: What is the difference between a Composite Index and two Single-Column Indexes?
> **Answer:** A Composite Index on `(A, B)` stores both values together in a single B-Tree structure sorted first by `A`, then by `B`. This allows a single $O(\log N)$ traversal to satisfy queries filtering on `WHERE A = 10 AND B = 20`. Two separate indexes on `A` and `B` require the database to scan both indexes independently and execute an in-memory **Bitmap Index Merge (BitmapOr / BitmapAnd)**, which incurs higher CPU and buffer overhead.

#### Q5: What is a Covering Index and how does the `INCLUDE` clause work?
> **Answer:** A covering index contains all the columns referenced by a query (predicates + projections). By utilizing `CREATE INDEX idx ON orders (customer_id) INCLUDE (total_amount);`, `customer_id` is stored in the searchable B-Tree key nodes, while `total_amount` is stored in the leaf payload without increasing tree depth. This guarantees **Zero Heap Page Fetches**.

#### Q6: How does the Cost Estimation Engine calculate execution cost without running the query?
> **Answer:** The engine simulates the PostgreSQL Cost-Based Optimizer (CBO) formula:
> $$\text{Cost} = (N_{\text{seq\_pages}} \times 1.0) + (N_{\text{rnd\_pages}} \times 4.0) + (N_{\text{tuples}} \times 0.01) + (N_{\text{operators}} \times 0.0025)$$
> It evaluates table presence, join degrees, and predicate indexability to predict whether the engine will execute an Index Scan ($O(\log N)$) or Sequential Scan ($O(N)$).

#### Q7: What is Partial Dependency in Second Normal Form (2NF)?
> **Answer:** Partial dependency occurs when a non-prime attribute depends on only a **proper subset** of a composite candidate key. For example, in `StudentCourse(student_id, course_id, student_name, grade)`, `(student_id, course_id)` is the composite primary key. `grade` depends on both, but `student_name` depends only on `student_id`. To achieve 2NF, the partial dependency is split into a separate `Students(student_id, student_name)` relation.

#### Q8: What is Transitive Dependency in Third Normal Form (3NF)?
> **Answer:** A transitive dependency occurs when non-prime attribute $Z$ depends on non-prime attribute $Y$, which depends on primary key $X$ ($X \rightarrow Y \rightarrow Z$). For instance: `student_id -> course_id` and `course_id -> faculty_name`. Since `course_id` is not a candidate key, modifying a course instructor requires updating multiple student records, causing update anomalies. 3NF removes this by decomposing into `StudentEnrollment(student_id, course_id)` and `Courses(course_id, faculty_name)`.

#### Q9: What happens when two tables are queried in `FROM` without a join condition?
> **Answer:** It results in a **Cartesian Product (CROSS JOIN)**, producing $|A| \times |B|$ rows. If Table A has 10,000 rows and Table B has 10,000 rows, the query generates $100,000,000$ intermediate tuples, rapidly causing memory exhaustion and storage buffer thrashing.

#### Q10: Why does the system recommend `EXPLAIN (ANALYZE, BUFFERS)`?
> **Answer:** Standard `EXPLAIN` only shows estimated planner costs. Adding `ANALYZE` forces query execution to capture actual runtime in milliseconds, while `BUFFERS` reports the exact number of 8KB disk blocks read from OS disk cache vs. retrieved from PostgreSQL RAM Shared Buffers (`shared hit`). A high shared hit ratio indicates that indexes are operating efficiently in memory.

---

## 📜 License
This project is released under the **MIT License**. Created for academic evaluation, database performance research, and software engineering capstone demonstrations.
