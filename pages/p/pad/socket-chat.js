export default {
	ecouterSocketChat () {
		this.$socket.on('message', (message) => {
			message.texte = this.formaterHTML(message.texte)
			this.messagesChat.push(message)
			if (message.identifiant !== this.identifiant && this.menu !== 'chat') {
				this.nouveauxMessagesChat++
			}
		})
		this.$socket.on('reinitialisermessages', (identifiant) => {
			this.messagesChat = []
			this.nouveauxMessagesChat = 0
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('historiqueConversationSupprime')
			}
		})
	}
}
