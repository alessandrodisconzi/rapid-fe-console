node {

  try {

    git branch: 'develop', url: 'https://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@github.com/Zorf87/rapid-fe-admin.git'

    // npm run build compila sempre il file .env.production, quindi in sviluppo lo devo sostituire
    stage('Prepare develop build') {
        sh "mv /var/jenkins_home/workspace/rapid-fe-admin-dev/.env.development /var/jenkins_home/workspace/rapid-fe-admin-dev/.env.production"
    }

    stage('Node Build') {
        withEnv(["NODEJS_HOME=${ tool "NodeJS 22" }", "PATH=${ tool "NodeJS 22" }/bin:${ env.PATH }"]) {
            // Recupera l'ultimo commit dalla cronologia Git locale
            def previousCommit = sh(script: "git rev-parse HEAD^1", returnStdout: true).trim()
            env.PREVIOUS_COMMIT = previousCommit

            // Usa il commit recuperato manualmente per ottenere il changelog
            def changelog = sh(script: "git log --pretty=format:%s ${env.PREVIOUS_COMMIT}..HEAD", returnStdout: true).trim()
            env.CHANGELOG = changelog

            // Esegue la build node
            sh 'npm ci'
            sh 'npm run build'
        }
    }

    stage('Build Docker image') {
        sh "rm -rf /app/rapid/rapid-fe-admin/dist"
        sh "mkdir -p /app/rapid/rapid-fe-admin"
        sh "mv /var/jenkins_home/workspace/rapid-fe-admin-dev/dist /app/rapid/rapid-fe-admin"
        sh "cp /var/jenkins_home/workspace/rapid-fe-admin-dev/Dockerfile /app/rapid/rapid-fe-admin/"
        sh "cp /var/jenkins_home/workspace/rapid-fe-admin-dev/.htaccess /app/rapid/rapid-fe-admin/dist/"
        sh "cp /var/jenkins_home/workspace/rapid-fe-admin-dev/httpd.conf /app/rapid/rapid-fe-admin/"
        sh "cp /var/jenkins_home/workspace/rapid-fe-admin-dev/docker-compose.yml /app/rapid/rapid-fe-admin/"
        sh "docker build --pull --rm -t rapid-fe-admin:develop /app/rapid/rapid-fe-admin"
    }

    stage('Restart application') {
        sh "docker compose -f /app/rapid/rapid-fe-admin/docker-compose.yml down"
        sh "docker compose -f /app/rapid/rapid-fe-admin/docker-compose.yml up -d --build"
        currentBuild.result = 'SUCCESS'
    }

    jiraSendBuildInfo()

    emailext(
        subject: "Esito della build di rapid-fe-admin-dev: SUCCESS",
        body: "La compilazione del servizio <strong>rapid-fe-admin-dev</strong> è avvenuto con <strong>SUCCESSO</strong>.<br>Le seguenti modifiche sono state incluse in questa build:<br>${env.CHANGELOG}<br>",
        to: "fabio.fuser@gmail.com, fedezorzi@gmail.com",
        from: "fabio.fuser@gmail.com",
        attachLog: true
    )

  } catch (Exception e) {
      currentBuild.result = 'ERROR'
      jiraSendBuildInfo()
      emailext(
          subject: "Esito della build di rapid-fe-admin-dev: ERROR",
          body: "Si è verificato un errore durante l'esecuzione della build di <strong>rapid-fe-admin-dev</strong>.<br/>Dettagli dell'errore: ${e}<br/>Verificare log allegato.",
          to: "fabio.fuser@gmail.com, fedezorzi@gmail.com",
          from: "rapid@diselsrl.com",
          attachLog: true
      )
      throw e
  }

}