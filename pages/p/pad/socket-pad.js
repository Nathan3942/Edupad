export default {
	ecouterSocketPad () {
		this.$socket.on('modifiernom', (nom, identifiant) => {
			this.modifierCaracteristique(identifiant, 'nom', nom)
			this.chargement = false
			if (identifiant === this.identifiant) {
				this.nom = nom
				this.notification = this.$t('nomModifie')
			}
		})
		this.$socket.on('modifiertitre', (titre, identifiant) => {
			this.pad.titre = titre
			document.title = titre + ' - Digipad by La Digitale'
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('titrePadModifie')
			}
		})
		this.$socket.on('modifiercodeacces', (code, identifiant) => {
			this.chargement = false
			this.modificationCode = false
			if (this.admin) {
				this.pad.code = code
				if (this.identifiant === identifiant) {
					this.notification = this.$t('codeAccesModifie')
				}
			} else if (this.pad.acces === 'code') {
				this.$socket.emit('sortie', this.pad.id, this.identifiant)
				window.location.reload()
			}
		})
		this.$socket.on('modifieradmins', (admins, identifiant) => {
			const adminAvant = this.admin
			this.pad.admins = admins
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('listeAdminsModifiee')
			}
			if (adminAvant !== this.admin) {
				this.notification = this.admin ? this.$t('droitsAdminAjoutes') : this.$t('droitsAdminRetires')
				this.appliquerChangementDroitsAdmin()
			}
		})
		this.$socket.on('adminsrefuses', (admins) => {
			this.chargement = false
			this.message = this.$t('adminsNonAjoutes') + ' ' + admins.join(', ')
		})
		this.$socket.on('reinitialiservues', (identifiant) => {
			this.pad.vues = 0
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('vuesReinitialisees')
				this.$nextTick(() => {
					if (document.querySelector('#menu-options.ouvert')) {
						document.querySelector('#menu-options .fermer')?.focus()
					}
				})
			}
		})
		this.$socket.on('modifieracces', (acces, code) => {
			this.pad.acces = acces
			this.chargement = false
			this.rafraichirUrlFond()
			if (this.admin) {
				if (acces === 'code') {
					this.pad.code = code
					this.codeVisible = true
				}
				this.notification = this.$t('accesPadModifie')
			} else if (acces !== 'public') {
				this.$socket.emit('sortie', this.pad.id, this.identifiant)
				if (acces === 'prive') {
					window.location.replace('/')
				} else {
					window.location.reload()
				}
			}
		})
		this.$socket.on('modifiercontributions', (contributions, contributionsPrecedentes, identifiant) => {
			this.pad.contributions = contributions
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('statutPadModifie')
			}
			if (!this.admin && contributionsPrecedentes === 'moderees') {
				this.notification = this.$t('rechargerPage')
			}
		})
		this.$socket.on('modifieraffichage', (affichage, colonnes, affichageColonnes, identifiant) => {
			if (colonnes) {
				this.pad.colonnes = colonnes
				this.pad.affichageColonnes = affichageColonnes
			}
			this.pad.affichage = affichage
			this.affichage = affichage
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.action = ''
				this.notification = this.$t('affichagePadModifie')
			}
		})
		this.$socket.on('modifierordre', (ordre, identifiant) => {
			const blocActif = document.querySelector('.bloc.actif')
			let blocId = ''
			if (blocActif) {
				blocId = blocActif.id
			}
			this.pad.ordre = ordre
			this.blocs.reverse()
			if (this.pad.affichage === 'colonnes') {
				this.definirColonnes(this.blocs)
			}
			this.$nextTick(() => {
				if (blocActif) {
					blocActif.classList.remove('actif')
					document.querySelector('#' + blocId).classList.add('actif')
					document.querySelector('#' + blocId)?.focus()
				}
			})
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreOrdreModifie')
			}
		})
		this.$socket.on('modifierlargeur', (largeur, identifiant) => {
			this.pad.largeur = largeur
			if (this.pad.affichage === 'mur') {
				this.pad.affichage = ''
				setTimeout(() => {
					this.pad.affichage = 'mur'
				}, 10)
			}
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreLargeurModifie')
			}
		})
		this.$socket.on('modifierfond', (fond, identifiant, fondUrl) => {
			this.pad.fond = fond
			this.pad.fondUrl = fondUrl
			this.chargerImages('#pad', () => {
				this.chargement = false
				if (this.admin && this.identifiant === identifiant) {
					this.notification = this.$t('arrierePlanModifie')
				}
			})
		})
		this.$socket.on('modifiercouleurfond', (fond, identifiant) => {
			this.pad.fond = fond
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('arrierePlanModifie')
			}
		})
		this.$socket.on('modifierfondrepete', (statut, identifiant) => {
			this.pad.fondRepete = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreFondModifie')
			}
		})
		this.$socket.on('modifieractivite', (statut, identifiant) => {
			this.pad.registreActivite = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreActiviteModifie')
			}
		})
		this.$socket.on('modifierconversation', (statut, identifiant) => {
			this.pad.conversation = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreConversationModifie')
			}
		})
		this.$socket.on('modifiertransfertpropriete', (statut, identifiant) => {
			this.pad.transfertPropriete = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreTransfertProprieteModifie')
			}
		})
		this.$socket.on('modifierlisteutilisateurs', (statut, identifiant) => {
			if (statut === 'desactivee' && this.menu === 'utilisateurs') {
				this.menu = ''
			}
			this.pad.listeUtilisateurs = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreListeUtilisateursModifie')
			}
		})
		this.$socket.on('modifiereditionnom', (statut, identifiant) => {
			this.pad.editionNom = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreEditionNomModifie')
			}
		})
		this.$socket.on('modifierfichiers', (statut, identifiant) => {
			this.pad.fichiers = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreFichiersModifie')
			}
		})
		this.$socket.on('modifierenregistrements', (statut, identifiant) => {
			this.pad.enregistrements = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreEnregistrementsModifie')
			}
		})
		this.$socket.on('modifierliens', (statut, identifiant) => {
			this.pad.liens = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreLiensModifie')
			}
		})
		this.$socket.on('modifierdocuments', (statut, identifiant) => {
			this.pad.documents = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreDocumentsModifie')
			}
		})
		this.$socket.on('modifiercommentaires', (statut, identifiant) => {
			this.pad.commentaires = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreCommentairesModifie')
			}
		})
		this.$socket.on('modifieretiquettes', (statut, identifiant) => {
			this.pad.etiquettes = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreEtiquettesModifie')
			}
		})
		this.$socket.on('modifierevaluations', (statut, identifiant) => {
			this.pad.evaluations = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreEvaluationModifie')
			}
		})
		this.$socket.on('modifiervisibilitecommentaires', (visibilite, identifiant) => {
			this.pad.visibiliteCommentaires = visibilite
			if (visibilite === 'admin') {
				this.pad.accesCommentaires = 'admin'
			}
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreCommentairesModifie')
			}
		})
		this.$socket.on('modifieraccescommentaires', (acces, identifiant) => {
			this.pad.accesCommentaires = acces
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreCommentairesModifie')
			}
		})
		this.$socket.on('modifiermoderationcommentaires', (statut, identifiant) => {
			this.pad.commentairesModeration = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreCommentairesModifie')
			}
		})
		this.$socket.on('modifiervisibiliteevaluations', (visibilite, identifiant) => {
			this.pad.visibiliteEvaluations = visibilite
			if (visibilite === 'admin') {
				this.pad.accesEvaluations = 'admin'
			}
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreEvaluationModifie')
			}
		})
		this.$socket.on('modifieraccesevaluations', (acces, identifiant) => {
			this.pad.accesEvaluations = acces
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreEvaluationModifie')
			}
		})
		this.$socket.on('modifiercopiebloc', (statut, identifiant) => {
			this.pad.copieBloc = statut
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('parametreCopieBlocModifie')
			}
		})
		this.$socket.on('modifiervisionneuse', (visionneuse, identifiant) => {
			this.pad.visionneuse = visionneuse
			this.chargement = false
			if (this.admin && this.identifiant === identifiant) {
				this.notification = this.$t('visionneuseModifiee')
			}
		})
		this.$socket.on('viderpad', (colonnes, affichageColonnes) => {
			this.activite = []
			this.pad.vues = 0
			this.pad.notification = []
			this.pad.colonnes = colonnes
			this.pad.affichageColonnes = affichageColonnes
			if (this.pad.affichage === 'colonnes') {
				this.definirColonnes([])
			} else {
				this.blocs = []
			}
			this.commentaires = []
			this.evaluations = []
			this.listeEvaluations = []
			this.messagesChat = []
			this.messageChat = ''
			this.nouveauxMessagesChat = 0
			this.fermerModaleBloc()
			if (this.modaleDiaporama) this.fermerModaleDiaporama()
			this.fermerMenu()
			this.notification = this.$t('padVideAdmin')
		})
	}
}
