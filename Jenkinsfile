node {

  try {

    git branch: 'develop', url: 'https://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@github.com/alessandrodisconzi/rapid-fe-console.git'

    // npm run build compila sempre il file .env.production, quindi in sviluppo lo devo sostituire
    stage('Prepare develop build') {
        sh "mv /var/jenkins_home/workspace/rapid-fe-console-dev/.env.development /var/jenkins_home/workspace/rapid-fe-console-dev/.env.production"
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
        sh "rm -rf /app/rapid/rapid-fe-console-dev/dist"
        sh "mkdir -p /app/rapid/rapid-fe-console-dev"
        sh "mv /var/jenkins_home/workspace/rapid-fe-console/dist /app/rapid/rapid-fe-console-dev/"
        sh "cp /var/jenkins_home/workspace/rapid-fe-console/Dockerfile /app/rapid/rapid-fe-console-dev/"
        sh "cp /var/jenkins_home/workspace/rapid-fe-console/.htaccess /app/rapid/rapid-fe-console-dev/dist/"
        sh "cp /var/jenkins_home/workspace/rapid-fe-console/httpd.conf /app/rapid/rapid-fe-console-dev/"
        sh "cp /var/jenkins_home/workspace/rapid-fe-console/docker-compose.yml /app/rapid/rapid-fe-console-dev/"
        sh "docker build --pull --rm -t rapid-fe-console:develop /app/rapid/rapid-fe-console-dev"
    }

    stage('Restart application') {
        sh "docker compose -f /app/rapid/rapid-fe-console-dev/docker-compose.yml down"
        sh "docker compose -f /app/rapid/rapid-fe-console-dev/docker-compose.yml up -d --build"
        currentBuild.result = 'SUCCESS'
    }

    jiraSendBuildInfo()

    emailext(
        subject: "Esito della build di rapid-fe-console: SUCCESS",
        body: "La compilazione del servizio <strong>rapid-fe-console</strong> è avvenuto con <strong>SUCCESSO</strong>.<br>Le seguenti modifiche sono state incluse in questa build:<br>${env.CHANGELOG}<br>",
        to: "fabio.fuser@gmail.com, fedezorzi@gmail.com",
        from: "fabio.fuser@gmail.com",
        attachLog: true
    )

  } catch (Exception e) {
      currentBuild.result = 'ERROR'
      jiraSendBuildInfo()
      emailext(
          subject: "Esito della build di rapid-fe-console: ERROR",
          body: "Si è verificato un errore durante l'esecuzione della build di <strong>rapid-fe-console</strong>.<br/>Dettagli dell'errore: ${e}<br/>Verificare log allegato.",
          to: "fabio.fuser@gmail.com, fedezorzi@gmail.com",
          from: "rapid@diselsrl.com",
          attachLog: true
      )
      throw e
  }

}