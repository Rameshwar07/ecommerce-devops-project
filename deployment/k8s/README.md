🚀 DEPLOY APPLICATION ON EXISTING EKS (REAL-TIME STEPS)

We’ll do this in 8 clear phases:

1️⃣ Connect to EKS
2️⃣ Create Docker images (FE & BE)
3️⃣ Push images to ECR
4️⃣ Create Kubernetes manifests
5️⃣ Deploy MongoDB
6️⃣ Deploy Backend
7️⃣ Deploy Frontend
8️⃣ Verify + expose app

1️⃣ CONNECT TO YOUR EKS CLUSTER
📍 Where?

👉 Your local laptop or bastion / EC2
👉 AWS CLI + kubectl must be installed

🔹 Step 1.1 — Update kubeconfig
aws eks update-kubeconfig \
  --region ap-south-1 \
  --name ecommerce-eks


Verify:

kubectl get nodes


✔ If nodes appear → EKS access is working

2️⃣ CREATE DOCKER IMAGES (FE & BE)
📍 Where?

👉 Inside frontend/ and backend/ folders

🔹 Backend Dockerfile (backend/Dockerfile)
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm","start"]

🔹 Frontend Dockerfile (frontend/Dockerfile)
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm","start"]

3️⃣ PUSH IMAGES TO AWS ECR
📍 Where?

👉 Same machine where Docker is installed

🔹 Step 3.1 — Create ECR repos (once)
aws ecr create-repository --repository-name ecommerce-backend
aws ecr create-repository --repository-name ecommerce-frontend

🔹 Step 3.2 — Login to ECR
aws ecr get-login-password --region ap-south-1 \
| docker login --username AWS --password-stdin <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com

🔹 Step 3.3 — Build & Push Backend
cd backend
docker build -t ecommerce-backend .
docker tag ecommerce-backend:latest <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com/ecommerce-backend:latest
docker push <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com/ecommerce-backend:latest

🔹 Step 3.4 — Build & Push Frontend
cd ../frontend
docker build -t ecommerce-frontend .
docker tag ecommerce-frontend:latest <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com/ecommerce-frontend:latest
docker push <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com/ecommerce-frontend:latest


✔ Images are now in ECR

4️⃣ CREATE KUBERNETES NAMESPACE
kubectl create namespace ecommerce

5️⃣ DEPLOY MONGODB (INSIDE EKS)
📄 k8s/mongo.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: mongo
  namespace: ecommerce
spec:
  replicas: 1
  selector:
    matchLabels:
      app: mongo
  template:
    metadata:
      labels:
        app: mongo
    spec:
      containers:
      - name: mongo
        image: mongo:6
        ports:
        - containerPort: 27017
---
apiVersion: v1
kind: Service
metadata:
  name: mongo
  namespace: ecommerce
spec:
  selector:
    app: mongo
  ports:
  - port: 27017


Apply:

kubectl apply -f k8s/mongo.yaml

6️⃣ DEPLOY BACKEND
📄 k8s/backend.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: backend
  namespace: ecommerce
spec:
  replicas: 2
  selector:
    matchLabels:
      app: backend
  template:
    metadata:
      labels:
        app: backend
    spec:
      containers:
      - name: backend
        image: <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com/ecommerce-backend:latest
        ports:
        - containerPort: 3000
        env:
        - name: MONGO_URL
          value: mongodb://mongo:27017/ecommerce
---
apiVersion: v1
kind: Service
metadata:
  name: backend
  namespace: ecommerce
spec:
  selector:
    app: backend
  ports:
  - port: 3000


Apply:

kubectl apply -f k8s/backend.yaml

7️⃣ DEPLOY FRONTEND
📄 k8s/frontend.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: frontend
  namespace: ecommerce
spec:
  replicas: 2
  selector:
    matchLabels:
      app: frontend
  template:
    metadata:
      labels:
        app: frontend
    spec:
      containers:
      - name: frontend
        image: <ACCOUNT_ID>.dkr.ecr.ap-south-1.amazonaws.com/ecommerce-frontend:latest
        ports:
        - containerPort: 3000
---
apiVersion: v1
kind: Service
metadata:
  name: frontend
  namespace: ecommerce
spec:
  type: LoadBalancer
  selector:
    app: frontend
  ports:
  - port: 80
    targetPort: 3000


Apply:

kubectl apply -f k8s/frontend.yaml

8️⃣ VERIFY DEPLOYMENT
kubectl get pods -n ecommerce
kubectl get svc -n ecommerce


Get LoadBalancer URL:

kubectl get svc frontend -n ecommerce


Open in browser:

http://<EXTERNAL-IP>


🎉 Your application is LIVE on EKS

🧠 HOW EVERYTHING CONNECTS (INTERVIEW GOLD)
User → ALB → Frontend Pod
               ↓
           Backend Service
               ↓
            MongoDB Pod