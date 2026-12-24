
pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out source code from GitHub'
                checkout scm
            }
        }

        stage('Verify Project Structure') {
            steps {
                echo 'Verifying React Laravel project structure'

                sh 'ls -la'
                sh 'test -f docker-compose.yml'
                sh 'test -f docker-compose.prod.yml'
                sh 'test -f backend/Dockerfile'
                sh 'test -f frontend/Dockerfile'

                echo 'Project structure verified successfully'
            }
        }

        stage('Docker Environment Check') {
            steps {
                sh 'docker --version'
                sh 'docker compose version'
            }
        }

        stage('Update Deployment Source') {
            steps {
                echo 'Updating production source code'

                sh '''
                    git -C /opt/react-laravel-app fetch origin development
                    git -C /opt/react-laravel-app reset --hard origin/development
                '''
            }
        }

        stage('Build Production Images') {
            steps {
                echo 'Building production Docker images'

                sh '''
                    docker compose \
                    --env-file /opt/react-laravel-app/.env.production \
                    -f /opt/react-laravel-app/docker-compose.prod.yml \
                    build
                '''
            }
        }

        stage('Deploy Production') {
            steps {
                echo 'Deploying application to EC2'

                sh '''
                    docker compose \
                    --env-file /opt/react-laravel-app/.env.production \
                    -f /opt/react-laravel-app/docker-compose.prod.yml \
                    up -d
                '''
            }
        }

        stage('Database Migration') {
            steps {
                echo 'Running Laravel production migrations'

                sh '''
                    docker compose \
                    --env-file /opt/react-laravel-app/.env.production \
                    -f /opt/react-laravel-app/docker-compose.prod.yml \
                    exec -T backend php artisan migrate --force
                '''
            }
        }
    }

    post {
        success {
            echo 'CI/CD Pipeline completed successfully!'
        }

        failure {
            echo 'CI/CD Pipeline failed. Check the console output.'
        }
    }
}
