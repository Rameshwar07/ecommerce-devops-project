pipeline {
  agent any

  environment {
    AWS_REGION = "ap-south-1"
    ACCOUNT_ID = "123456789012"
    ECR_BACKEND = "${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/ecommerce-backend"
    ECR_FRONTEND = "${ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/ecommerce-frontend"
  }

  stages {

    stage('Checkout Code') {
      steps {
        git branch: 'main',
            url: 'https://github.com/your-org/ecommerce-app.git'
      }
    }

    stage('Login to ECR') {
      steps {
        sh '''
          aws ecr get-login-password --region $AWS_REGION \
          | docker login --username AWS --password-stdin $ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com
        '''
      }
    }

    stage('Build Backend Image') {
      steps {
        sh '''
          cd backend
          docker build -t ecommerce-backend .
          docker tag ecommerce-backend:latest $ECR_BACKEND:latest
        '''
      }
    }

    stage('Push Backend Image') {
      steps {
        sh 'docker push $ECR_BACKEND:latest'
      }
    }

    stage('Build Frontend Image') {
      steps {
        sh '''
          cd frontend
          docker build -t ecommerce-frontend .
          docker tag ecommerce-frontend:latest $ECR_FRONTEND:latest
        '''
      }
    }

    stage('Push Frontend Image') {
      steps {
        sh 'docker push $ECR_FRONTEND:latest'
      }
    }

    stage('Deploy to EKS') {
      steps {
        sh '''
          kubectl apply -f k8s/mongo.yaml
          kubectl apply -f k8s/backend.yaml
          kubectl apply -f k8s/frontend.yaml
        '''
      }
    }
  }
}
