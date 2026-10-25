export default {
	ecouterSocketConnexion () {
		this.$socket.io.on('reconnect', () => {
			if (this.accesAutorise && this.pad.hasOwnProperty('id')) {
				this.$socket.emit('connexion', { pad: this.pad.id, identifiant: this.identifiant, nom: this.nom })
			}
		})
		this.$socket.on('connexion', (donnees) => {
			this.definirUtilisateurs(donnees)
		})
		this.$socket.on('deconnexion', (identifiant) => {
			this.utilisateurs = this.utilisateurs.filter((utilisateur) => {
				return utilisateur.identifiant !== identifiant
			})
		})
		this.$socket.on('erreur', () => {
			this.chargement = false
			this.annonceDeplacement = ''
			this.message = this.$t('erreurActionServeur')
		})
		this.$socket.on('espacedisque', () => {
			this.chargement = false
			this.message = this.$t('erreurEspaceDisque')
		})
		this.$socket.on('verifieracces', (donnees) => {
			if (donnees.acces === true) {
				this.accesAutorise = true
				this.blocs = donnees.blocs
				this.activite = donnees.activite
				this.pad.colonnes = donnees.pad.colonnes
				this.pad.affichageColonnes = donnees.pad.affichageColonnes
				this.pad.fondUrl = donnees.pad.fondUrl
				if (this.pad.affichage === 'colonnes') {
					this.definirColonnes(this.blocs)
					if (!this.mobile) {
						this.$nextTick(() => {
							this.activerDefilementHorizontal()
						})
					}
				}
				this.afficherBlocURL()
				this.$socket.emit('connexion', { pad: this.pad.id, identifiant: this.identifiant, nom: this.nom })
			} else {
				this.modale = 'code-acces'
				this.$nextTick(() => {
					document.querySelector('#champ-code')?.focus()
				})
			}
		})
		this.$socket.on('erreurevacuation', () => {
			this.chargement = false
			this.empilerMessage(this.$t('erreurEvacuationVisiteurs'))
		})
		this.$socket.on('synchronisationfichiers', (acces) => {
			this.chargement = false
			this.notification = acces === 'public' ? this.$t('synchronisationFichiersEnCours') : this.$t('synchronisationFichiersFermetureEnCours')
		})
		this.$socket.on('erreurfichiers', (nombre) => {
			this.chargement = false
			this.empilerMessage(nombre > 0 ? this.$t('erreurSynchronisationFichiers', { nombre }) : this.$t('erreurSynchronisationFichiersIncomplete'))
		})
		this.$socket.on('modifiernotification', (donnees) => {
			this.pad.notification = donnees
		})
		this.$socket.on('deconnecte', (sessionExpiree) => {
			this.chargement = false
			this.notification = sessionExpiree === true ? this.$t('sessionExpiree') : this.$t('problemeConnexion')
		})
		this.$socket.on('nonautorise', () => {
			this.chargement = false
			this.annonceDeplacement = ''
			this.message = this.$t('actionNonAutorisee')
		})
		this.$socket.on('maintenance', () => {
			window.location.href = '/maintenance'
		})
	}
}
