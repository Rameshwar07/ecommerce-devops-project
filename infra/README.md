🚀 EXECUTION STEPS (REAL COMMANDS)
Step 1️⃣ Configure AWS
aws configure

Step 2️⃣ Initialize Terraform
terraform init

Step 3️⃣ Validate
terraform validate

Step 4️⃣ Create Infra
terraform apply


Type yes

⏳ Takes ~15 minutes

Step 5️⃣ Configure kubectl
aws eks update-kubeconfig \
--name ecommerce-eks \
--region ap-south-1


Verify:

kubectl get nodes

✅ Nodes ready → Infra DONE







🚀 END-TO-END INFRA EXECUTION STEPS
(Terraform + AWS + EKS)
🔰 PHASE 0 — PREREQUISITES (ONE-TIME)
✅ 0.1 Create IAM User

In AWS Console:

IAM → Users → Create user

Access type: Programmatic

Attach policy: AdministratorAccess

✅ 0.2 Install Tools (Local Machine / EC2)
# AWS CLI
sudo yum install awscli -y   # Amazon Linux
aws --version

# Terraform
wget https://releases.hashicorp.com/terraform/1.6.6/terraform_1.6.6_linux_amd64.zip
unzip terraform_1.6.6_linux_amd64.zip
sudo mv terraform /usr/local/bin/
terraform -v

# kubectl
curl -o kubectl https://amazon-eks.s3.us-west-2.amazonaws.com/1.28.0/2023-11-14/bin/linux/amd64/kubectl
chmod +x kubectl
sudo mv kubectl /usr/local/bin/
kubectl version --client

✅ 0.3 Configure AWS CLI
aws configure


Enter:

AWS Access Key ID     : xxxxxxxxx
AWS Secret Access Key : xxxxxxxxx
Region                : ap-south-1
Output format         : json


Verify:

aws sts get-caller-identity

🏗️ PHASE 1 — TERRAFORM EXECUTION (INFRA CREATION)
📁 1.1 Go to Infra Directory
cd infra
ls


You should see:

provider.tf  vpc.tf  iam.tf  eks.tf  nodegroup.tf
variables.tf terraform.tfvars outputs.tf

📦 1.2 Initialize Terraform
terraform init


✔ Downloads AWS provider
✔ Initializes backend

🔍 1.3 Validate Configuration
terraform validate


Expected:

Success! The configuration is valid.

🧪 1.4 Plan Infra
terraform plan


✔ Shows resources to be created
✔ No errors

🚀 1.5 Create Infrastructure
terraform apply


Type:

yes


⏳ Takes 10–15 minutes

Terraform creates:

VPC

Subnets

IAM roles

EKS cluster

Node group

✅ 1.6 Verify Infra in AWS Console

Check:

VPC → ecommerce-vpc

EKS → ecommerce-eks

EC2 → Worker nodes running

☸️ PHASE 2 — CONNECT TO EKS
🔑 2.1 Update kubeconfig
aws eks update-kubeconfig \
  --name ecommerce-eks \
  --region ap-south-1

🧪 2.2 Verify Cluster Access
kubectl get nodes


Expected:

NAME                         STATUS   ROLES    AGE   VERSION
ip-10-0-x-x.ap-south-1...    Ready    <none>   ...   ...


🎉 Cluster ready!

🌐 PHASE 3 — INGRESS & CLUSTER ADD-ONS
🔹 3.1 Install AWS Load Balancer Controller
kubectl apply -f https://github.com/kubernetes-sigs/aws-load-balancer-controller/releases/latest/download/v2_5_1_full.yaml


Verify:

kubectl get pods -n kube-system

🔹 3.2 Create Namespaces
kubectl create namespace prod
kubectl create namespace monitoring

📊 PHASE 4 — MONITORING INFRA
🔹 4.1 Install Helm
curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash
helm version

🔹 4.2 Install Prometheus + Grafana
helm repo add prometheus-community https://prometheus-community.github.io/helm-charts
helm repo update

helm install monitoring prometheus-community/kube-prometheus-stack \
  -n monitoring --create-namespace


Verify:

kubectl get pods -n monitoring

🔹 4.3 Access Grafana
kubectl port-forward svc/monitoring-grafana 3000:80 -n monitoring


Login:

admin / prom-operator

🚀 PHASE 5 — APPLICATION DEPLOYMENT (INFRA READY)
🔹 5.1 Deploy Application Components
kubectl apply -f k8s/mongo.yaml
kubectl apply -f k8s/backend.yaml
kubectl apply -f k8s/frontend.yaml
kubectl apply -f k8s/ingress.yaml

🔹 5.2 Verify
kubectl get pods -n prod
kubectl get svc -n prod
kubectl get ingress -n prod


Copy ALB DNS → open in browser

🚨 PHASE 6 — MONITORING VALIDATION
🔹 6.1 Create ServiceMonitor
kubectl apply -f k8s/monitoring/servicemonitor.yaml


Verify in Prometheus UI → Targets

🔹 6.2 Failure Testing (MANDATORY)
kubectl delete pod -l app=backend -n prod


✔ Pod recreated
✔ Metrics spike
✔ Alert triggers

🧹 PHASE 7 — CLEANUP (IMPORTANT)
terraform destroy


Type:

yes


💸 Avoid AWS billing surprises.