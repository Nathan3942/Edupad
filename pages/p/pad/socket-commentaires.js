export default {
	ecouterSocketCommentaires () {
		this.$socket.on('commenterbloc', (donnees) => {
			if (this.blocs.map((e) => { return e.bloc }).includes(donnees.bloc)) {
				this.synchroniserCommentaires(donnees.bloc, donnees.commentaires, donnees.commentairesEnAttente)
				if (this.admin || (this.commentairesVisibles && (donnees.visibilite === 'visible' || donnees.identifiant === this.identifiant))) {
					this.activite.unshift({ id: donnees.activiteId, bloc: donnees.bloc, identifiant: donnees.identifiant, nom: donnees.nom, titre: donnees.titre, date: donnees.date, type: 'bloc-commente' })
				}
				const modaleOuverte = this.verifierModaleCommentaires(donnees.bloc)
				if (donnees.hasOwnProperty('texte')) {
					if (modaleOuverte) {
						this.commentaires.push({ id: donnees.id, identifiant: donnees.identifiant, nom: donnees.nom, texte: donnees.texte, date: donnees.date, visibilite: donnees.visibilite })
					}
				} else if (modaleOuverte && this.commentairesVisibles) {
					this.rafraichirCommentaires(donnees.bloc)
				}
				if (this.commentaireEnvoye === donnees.bloc && donnees.identifiant === this.identifiant) {
					this.commentaireEnvoye = ''
					this.annoncerMessage(donnees.visibilite === 'masquee' ? this.$t('commentaireEnModeration') : this.$t('commentaireAjoute'))
				}
			}
		})
		this.$socket.on('modifiercommentaire', (donnees) => {
			if (this.commentaireEnregistre !== '' && this.commentaireEnregistre === donnees.id) {
				this.commentaireEnregistre = ''
				this.annoncerMessage(this.$t('commentaireModifie'))
			}
			if (!donnees.hasOwnProperty('texte')) {
				if (this.verifierModaleCommentaires(donnees.bloc) && this.commentairesVisibles) {
					this.rafraichirCommentaires(donnees.bloc)
				}
				return
			}
			if (this.verifierModaleCommentaires(donnees.bloc)) {
				const commentaires = this.commentaires
				commentaires.forEach((commentaire) => {
					if (commentaire.id === donnees.id) {
						commentaire.texte = donnees.texte
					}
				})
				this.commentaires = commentaires
			}
		})
		this.$socket.on('supprimercommentaire', (donnees) => {
			this.synchroniserCommentaires(donnees.bloc, donnees.commentaires, donnees.commentairesEnAttente)
			if (donnees.activitePublication) {
				this.activite = this.activite.filter((entree) => entree.id !== donnees.activitePublication)
			}
			if (!this.verifierModaleCommentaires(donnees.bloc)) return
			const commentaires = this.commentaires
			const indexCommentaire = commentaires.findIndex(commentaire => commentaire.id === donnees.id)
			if (indexCommentaire !== -1) {
				commentaires.splice(indexCommentaire, 1)
			}
			this.commentaires = commentaires
			if (this.commentaireSupprime !== '' && this.commentaireSupprime === donnees.id) {
				this.commentaireSupprime = ''
				this.annoncerMessage(this.$t('commentaireSupprime'))
				this.$nextTick(() => {
					document.querySelector('#commentaire .contenu-editeur-commentaire')?.focus()
				})
			}
		})
		this.$socket.on('commentaires', (commentaires, type, bloc) => {
			if (type === 'discussion' && this.bloc !== bloc) return
			if (type === 'diapositive' && (!this.donneesBloc || this.donneesBloc.bloc !== bloc)) return
			if (type === 'rafraichir' && !this.verifierModaleCommentaires(bloc)) return
			this.commentaires = commentaires
			if (type === 'rafraichir') {
				return
			}
			if (type === 'discussion') {
				this.chargement = false
				this.elementPrecedentCommentaires = (document.activeElement || document.body)
				this.modale = 'commentaires'
				this.$nextTick(() => {
					this.genererEditeur()
					setTimeout(() => {
						document.querySelector('#discussion .contenu-editeur-commentaire')?.focus()
						document.querySelector('#discussion').addEventListener('click', this.gererFocusCommentaires)
					}, 0)
				})
			} else {
				this.chargerDiapositive()
			}
		})
		this.$socket.on('evaluerbloc', (donnees) => {
			this.chargement = false
			if (this.blocs.map((e) => { return e.bloc }).includes(donnees.bloc)) {
				if (this.evaluationsVisibles && donnees.hasOwnProperty('evaluation')) {
					const blocs = this.blocs
					blocs.forEach((item) => {
						if (item.bloc === donnees.bloc) {
							item.evaluations.push(donnees.evaluation)
						}
					})
					this.blocs = blocs
					this.activite.unshift({ id: donnees.activiteId, bloc: donnees.bloc, identifiant: donnees.identifiant, nom: donnees.nom, titre: donnees.titre, date: donnees.date, type: 'bloc-evalue' })
					if (donnees.identifiant === this.identifiant) {
						this.annoncerEvaluation(donnees.bloc, this.$t('evaluationEnregistree'))
					}
				}
			}
		})
		this.$socket.on('modifierevaluation', (id, bloc, date, etoiles) => {
			this.chargement = false
			let evaluationUtilisateur = false
			const blocs = this.blocs
			blocs.forEach((item, index) => {
				if (item.bloc === bloc) {
					const evaluations = item.evaluations
					evaluations.forEach((evaluation) => {
						if (evaluation.id === id) {
							evaluation.date = date
							evaluation.etoiles = etoiles
							evaluationUtilisateur = (evaluation.identifiant === this.identifiant)
						}
					})
				}
			})
			this.blocs = blocs
			if (evaluationUtilisateur) {
				this.annoncerEvaluation(bloc, this.$t('evaluationEnregistree'))
			}
		})
		this.$socket.on('supprimerevaluation', (id, bloc) => {
			this.chargement = false
			let evaluationUtilisateur = false
			const blocs = this.blocs
			blocs.forEach((item) => {
				if (item.bloc === bloc) {
					evaluationUtilisateur = item.evaluations.some((evaluation) => evaluation.id === id && evaluation.identifiant === this.identifiant)
					item.evaluations = item.evaluations.filter((evaluation) => {
						return evaluation.id !== id
					})
				}
			})
			this.blocs = blocs
			if (evaluationUtilisateur) {
				this.annoncerEvaluation(bloc, this.$t('evaluationSupprimee'))
			}
		})
		this.$socket.on('autorisercommentaire', (donnees) => {
			this.chargement = false
			const modaleOuverte = this.verifierModaleCommentaires(donnees.bloc)
			if (modaleOuverte && donnees.hasOwnProperty('texte')) {
				const commentaires = this.commentaires
				const indexCommentaire = commentaires.findIndex((commentaire) => { return commentaire.id === donnees.id })
				if (indexCommentaire !== -1) {
					commentaires[indexCommentaire].visibilite = 'visible'
				} else {
					commentaires.push({ id: donnees.id, identifiant: donnees.identifiant, nom: donnees.nom, texte: donnees.texte, date: donnees.date, visibilite: 'visible' })
				}
				this.commentaires = commentaires
			} else if (modaleOuverte && this.commentairesVisibles) {
				this.rafraichirCommentaires(donnees.bloc)
			}
			this.synchroniserCommentaires(donnees.bloc, donnees.commentaires, donnees.commentairesEnAttente)
			if (this.admin || this.pad.visibiliteCommentaires !== 'admin') {
				if (donnees.publication && !this.activite.some((entree) => { return entree.id === donnees.publication.activiteId && entree.type === 'bloc-commente' })) {
					this.activite.unshift({ id: donnees.publication.activiteId, bloc: donnees.bloc, identifiant: donnees.publication.identifiant, nom: donnees.publication.nom, titre: donnees.titre, date: donnees.publication.date, type: 'bloc-commente' })
				}
				this.activite.unshift({ id: donnees.activiteId, bloc: donnees.bloc, identifiant: donnees.admin, nom: donnees.nomAdmin, titre: donnees.titre, date: donnees.dateValidation, type: 'commentaire-valide' })
			}
			if (!this.admin && donnees.identifiant === this.identifiant) {
				this.notification = this.$t('commentairePublie', { titre: donnees.titre })
			}
		})
		this.$socket.on('evaluations', (evaluations, bloc) => {
			this.chargement = false
			if (bloc !== undefined && this.bloc !== bloc) return
			this.listeEvaluations = evaluations
			this.modale = 'liste-evaluations'
			this.$nextTick(() => {
				document.querySelector('.modale .fermer')?.focus()
			})
		})
	}
}
