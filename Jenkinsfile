def project = 'rapid-fe-console'

node {

  try {

    git branch: 'develop', 
        credentialsId: 'github-disconzi',
        url: 'https://github.com/alessandrodisconzi/rapid-fe-console.git'

    // npm run build compila sempre il file .env.production, quindi in sviluppo lo devo sostituire
    stage('Prepare develop build') {
        sh "mv /var/jenkins_home/workspace/${project}-dev/.env.development /var/jenkins_home/workspace/${project}-dev/.env.production"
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
        sh "rm -rf /app/rapid/${project}/dist"
        sh "mkdir -p /app/rapid/${project}"
        sh "mv /var/jenkins_home/workspace/${project}-dev/dist /app/rapid/${project}/"
        sh "cp /var/jenkins_home/workspace/${project}-dev/Dockerfile /app/rapid/${project}/"
        sh "cp /var/jenkins_home/workspace/${project}-dev/.htaccess /app/rapid/${project}/dist/"
        sh "cp /var/jenkins_home/workspace/${project}-dev/httpd.conf /app/rapid/${project}/"
        sh "cp /var/jenkins_home/workspace/${project}-dev/docker-compose.yml /app/rapid/${project}/"
        sh "docker build --pull --rm -t rapid-fe-console:develop /app/rapid/${project}"
    }

    stage('Restart application') {
        sh "docker compose -f /app/rapid/${project}/docker-compose.yml down"
        sh "docker compose -f /app/rapid/${project}/docker-compose.yml up -d --build"
        currentBuild.result = 'SUCCESS'
    }

    jiraSendBuildInfo()

    emailext(
        subject: "Esito della build di ${project}-dev: SUCCESS",
        body: "La compilazione del servizio <strong>${project}-dev</strong> è avvenuto con <strong>SUCCESSO</strong>.<br>Le seguenti modifiche sono state incluse in questa build:<br>${env.CHANGELOG}<br>",
        to: "fabio.fuser@gmail.com, fedezorzi@gmail.com",
        from: "fabio.fuser@gmail.com",
        attachLog: true
    )

  } catch (Exception e) {
      currentBuild.result = 'ERROR'
      jiraSendBuildInfo()
      emailext(
          subject: "Esito della build di ${project}-dev: ERROR",
          body: "Si è verificato un errore durante l'esecuzione della build di <strong>${project}-dev</strong>.<br/>Dettagli dell'errore: ${e}<br/>Verificare log allegato.",
          to: "fabio.fuser@gmail.com, fedezorzi@gmail.com",
          from: "rapid@diselsrl.com",
          attachLog: true
      )
      throw e
  }

}