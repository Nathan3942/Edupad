export default {
	ecouterSocketActivite () {
		this.$socket.on('reinitialiseractivite', (identifiant) => {
			this.activite = []
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('activiteSupprimee')
			}
		})
		this.$socket.on('supprimeractivite', (id, identifiant) => {
			this.activite = this.activite.filter((activite) => {
				return activite.id !== id
			})
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('entreeActiviteSupprimee')
			}
		})
	}
}
