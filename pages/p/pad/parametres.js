import axios from 'axios'
import fileSaver from 'file-saver'
import interrupteurs from './interrupteurs.js'
import { modifierLangue } from '#root/renderer/methodes-communes.js'
const { saveAs } = fileSaver

export default {
	ouvrirModaleAdmins () {
		this.menu = ''
		this.admins = JSON.parse(JSON.stringify(this.pad.admins))
		this.modale = 'admins'
		this.$nextTick(() => {
			document.querySelector('.modale .fermer')?.focus()
		})
	},
	ajouterAdmin () {
		const identifiantAdmin = document.querySelector('#ajouter-admin input').value.trim()
		if (identifiantAdmin !== '' && this.identifiant !== identifiantAdmin && !this.admins.includes(identifiantAdmin)) {
			this.chargement = true
			axios.post(this.hote + '/api/verifier-identifiant', {
				identifiant: identifiantAdmin
			}).then(() => {
				this.chargement = false
				this.admins.push(identifiantAdmin)
				document.querySelector('#ajouter-admin input').value = ''
			}).catch((err) => {
				this.chargement = false
				if (err.response?.data === 'identifiant_non_valide') {
					this.message = this.$t('identifiantNonValide')
				} else {
					this.message = this.definirMessageErreur(err)
				}
			})
		}
	},
	supprimerAdmin (identifiantAdmin) {
		const index = this.admins.indexOf(identifiantAdmin)
		if (index !== -1) {
			this.admins.splice(index, 1)
		}
	},
	modifierAdmins () {
		if (this.admins.toString() !== this.pad.admins.toString()) {
			this.modale = ''
			this.$socket.emit('modifieradmins', this.pad.id, this.admins, this.identifiant)
			this.chargement = true
		}
	},
	fermerModaleAdmins () {
		this.modale = ''
		this.admins = []
		this.gererFocus()
	},
	afficherActivite () {
		if (this.menu !== 'activite') {
			this.elementPrecedent = (document.activeElement || document.body)
			this.menu = 'activite'
			this.$nextTick(() => {
				setTimeout(() => {
					document.querySelector('#menu-activite')?.classList.add('ouvert')
					document.querySelector('#menu-activite .fermer')?.focus()
				}, 0)
			})
		} else {
			this.fermerMenu()
		}
	},
	afficherChat () {
		this.nouveauxMessagesChat = 0
		if (this.menu !== 'chat') {
			this.elementPrecedent = (document.activeElement || document.body)
			this.menu = 'chat'
			this.$nextTick(() => {
				setTimeout(() => {
					document.querySelector('#menu-conversation')?.classList.add('ouvert')
					document.querySelector('#menu-conversation .fermer')?.focus()
				}, 0)
			})
		} else {
			this.fermerMenu()
		}
	},
	afficherOptions () {
		if (this.menu !== 'options') {
			this.elementPrecedent = (document.activeElement || document.body)
			this.menu = 'options'
			this.$nextTick(() => {
				setTimeout(() => {
					document.querySelector('#menu-options')?.classList.add('ouvert')
					document.querySelector('#menu-options .fermer')?.focus()
				}, 0)
			})
		} else {
			this.fermerMenuOptions()
		}
	},
	afficherUtilisateurs () {
		if (this.menu !== 'utilisateurs') {
			this.elementPrecedent = (document.activeElement || document.body)
			this.menu = 'utilisateurs'
			this.$nextTick(() => {
				setTimeout(() => {
					document.querySelector('#menu-utilisateurs')?.classList.add('ouvert')
					document.querySelector('#menu-utilisateurs .fermer')?.focus()
				}, 0)
			})
		} else {
			this.fermerMenu()
		}
	},
	fermerMenu () {
		this.menu = ''
		this.gererFocus()
	},
	envoyerMessage () {
		if (this.messageChat !== '') {
			this.$socket.emit('message', this.pad.id, this.messageChat, this.identifiant, this.nom)
			this.messageChat = ''
		}
	},
	afficherReinitialiserMessages () {
		this.messageConfirmation = this.$t('confirmationSupprimerMessages')
		this.typeConfirmation = 'reinitialiser-messages'
		this.elementPrecedent = (document.activeElement || document.body)
		this.modaleConfirmation = true
		this.$nextTick(() => {
			document.querySelector('.modale .bouton')?.focus()
		})
	},
	reinitialiserMessages () {
		this.$socket.emit('reinitialisermessages', this.pad.id, this.identifiant)
		this.chargement = true
		this.menu = ''
		this.fermerModaleConfirmation()
	},
	afficherReinitialiserActivite () {
		this.messageConfirmation = this.$t('confirmationSupprimerActivite')
		this.typeConfirmation = 'reinitialiser-activite'
		this.elementPrecedent = (document.activeElement || document.body)
		this.modaleConfirmation = true
		this.$nextTick(() => {
			document.querySelector('.modale .bouton')?.focus()
		})
	},
	reinitialiserActivite () {
		this.$socket.emit('reinitialiseractivite', this.pad.id, this.identifiant)
		this.chargement = true
		this.menu = ''
		this.fermerModaleConfirmation()
	},
	supprimerActivite (id) {
		this.$socket.emit('supprimeractivite', this.pad.id, id, this.identifiant)
		this.chargement = true
	},
	modifierTitre () {
		const titre = document.querySelector('#titre-pad').value
		if (this.pad.titre !== titre && titre !== '') {
			this.$socket.emit('modifiertitre', this.pad.id, titre, this.identifiant)
			this.chargement = true
		}
	},
	modifierLangue,
	afficherReinitialiserVues () {
		this.messageConfirmation = this.$t('confirmationReinitialiserVues')
		this.typeConfirmation = 'reinitialiser-vues'
		this.elementPrecedent = (document.activeElement || document.body)
		this.modaleConfirmation = true
		this.$nextTick(() => {
			document.querySelector('.modale .bouton')?.focus()
		})
	},
	reinitialiserVues () {
		this.$socket.emit('reinitialiservues', this.pad.id, this.identifiant)
		this.chargement = true
		this.fermerModaleConfirmation()
	},
	modifierAcces (acces) {
		if (this.pad.acces !== acces) {
			this.$socket.emit('modifieracces', this.pad.id, acces, this.identifiant)
			this.chargement = true
		}
	},
	modifierContributions (contributions) {
		if (this.pad.contributions !== contributions) {
			this.$socket.emit('modifiercontributions', this.pad.id, contributions, this.pad.contributions, this.identifiant)
			this.chargement = true
		}
	},
	modifierAffichage (affichage) {
		if (this.pad.affichage !== affichage) {
			const titreColonne = (affichage === 'colonnes' && (!this.pad.colonnes || this.pad.colonnes.length === 0)) ? this.$t('colonneSansTitre') : ''
			this.$socket.emit('modifieraffichage', this.pad.id, affichage, titreColonne, this.identifiant)
			this.chargement = true
		}
	},
	modifierOrdre (ordre) {
		if (this.pad.ordre !== ordre) {
			this.$socket.emit('modifierordre', this.pad.id, ordre, this.identifiant)
			this.chargement = true
		}
	},
	modifierLargeur (largeur) {
		if (this.pad.largeur !== largeur) {
			this.$socket.emit('modifierlargeur', this.pad.id, largeur, this.identifiant)
			this.chargement = true
		}
	},
	modifierFond (fond) {
		if (this.pad.fond !== fond) {
			this.$socket.emit('modifierfond', this.pad.id, '/img/' + fond, this.identifiant)
			this.chargement = true
		}
	},
	modifierCouleurFond (event) {
		if (this.pad.fond !== event.target.value) {
			this.$socket.emit('modifiercouleurfond', this.pad.id, event.target.value, this.identifiant)
			this.chargement = true
		}
	},
	async ajouterFond () {
		const champ = document.querySelector('#televerser-fond')
		const formats = ['jpg', 'jpeg', 'png', 'gif']
		if (champ.files && champ.files[0]) {
			const extension = champ.files[0].name.substring(champ.files[0].name.lastIndexOf('.') + 1).toLowerCase()
			if (formats.includes(extension) && champ.files[0].size <= 3072000) {
				this.chargement = true
				const fichier = champ.files[0]
				const formulaire = new FormData()
				formulaire.append('pad', this.pad.id)
				formulaire.append('fichier', fichier)
				let jeton
				try {
					jeton = await this.recupererJetonTeleversement('fond', this.pad.id)
				} catch (err) {
					this.chargement = false
					this.message = this.definirMessageErreur(err)
					return
				}
				axios.post(this.hoteTeleversement + '/api/televerser-fond', formulaire, {
					headers: { 'x-jeton-televersement': jeton },
					onUploadProgress: (progression) => {
						const pourcentage = parseInt(Math.round((progression.loaded * 100) / progression.total))
						this.progressionFond = pourcentage
					}
				}).then((reponse) => {
					const donnees = reponse.data
					this.$socket.emit('modifierfond', this.pad.id, donnees, this.identifiant)
					this.progressionFond = 0
					champ.value = ''
				}).catch((err) => {
					this.chargement = false
					champ.value = ''
					this.progressionFond = 0
					if (err.response?.data === 'non_connecte') {
						window.location.replace('/')
					} else if (err.response?.data === 'erreur_televersement') {
						this.message = this.$t('erreurTeleversementFichier')
					} else if (err.response?.data === 'erreur_espace_disque') {
						this.message = this.$t('erreurEspaceDisque')
					} else if (err.response?.data === 'fichier_trop_volumineux') {
						this.message = this.$t('tailleMaximale', { taille: 3 })
					} else if (err.response?.data === 'non_autorise') {
						this.message = this.$t('actionNonAutorisee')
					} else {
						this.message = this.definirMessageErreur(err)
					}
				})
			} else {
				if (formats.includes(extension) === false) {
					this.message = this.$t('formatFichierPasAccepte')
				} else if (champ.files[0].size > 3072000) {
					this.message = this.$t('tailleMaximale', { taille: 3 })
				}
				champ.value = ''
			}
		} else {
			champ.value = ''
		}
	},
	modifierInterrupteur (champ, actif) {
		const parametre = interrupteurs[champ]
		const statut = actif ? parametre.valeurs[0] : parametre.valeurs[1]
		this.$socket.emit(parametre.evenement, this.pad.id, statut, this.identifiant)
		this.chargement = true
	},
	modifierTransfertPropriete (actif) {
		if (actif) {
			this.$socket.emit('modifiertransfertpropriete', this.pad.id, 'active', this.identifiant)
		} else {
			this.$socket.emit('modifiertransfertpropriete', this.pad.id, 'desactive', this.identifiant)
		}
		this.chargement = true
	},
	ajouterEtiquette () {
		const champ = document.querySelector('#ajouter-etiquette input[type="text"]')
		if (champ === null) return
		const nom = champ.value.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().substring(0, 32)
		if (nom === '' || this.etiquettes.length >= this.limiteEtiquettes) return
		if (this.etiquettes.some((etiquette) => etiquette.nom.toLowerCase() === nom.toLowerCase())) {
			this.message = this.$t('etiquetteExistante')
			return
		}
		this.etiquettes.push({ nom: nom, couleur: this.couleurEtiquette })
		champ.value = ''
		champ.focus()
	},
	supprimerEtiquette (index) {
		if (index >= 0 && index < this.etiquettes.length) {
			this.etiquettes.splice(index, 1)
		}
	},
	verifierEtiquettesRecherche (item, requete) {
		if (this.pad.etiquettes !== 'activees' || !Array.isArray(item.etiquettes)) return false
		return item.etiquettes.some((etiquette) => (etiquette.nom || '').toLowerCase().includes(requete))
	},
	modifierVisibiliteCommentaires (visibilite) {
		if (this.pad.visibiliteCommentaires !== visibilite) {
			this.$socket.emit('modifiervisibilitecommentaires', this.pad.id, visibilite, this.identifiant)
			this.chargement = true
		}
	},
	modifierAccesCommentaires (acces) {
		if (this.pad.accesCommentaires !== acces) {
			this.$socket.emit('modifieraccescommentaires', this.pad.id, acces, this.identifiant)
			this.chargement = true
		}
	},
	modifierVisibiliteEvaluations (visibilite) {
		if (this.pad.visibiliteEvaluations !== visibilite) {
			this.$socket.emit('modifiervisibiliteevaluations', this.pad.id, visibilite, this.identifiant)
			this.chargement = true
		}
	},
	modifierAccesEvaluations (acces) {
		if (this.pad.accesEvaluations !== acces) {
			this.$socket.emit('modifieraccesevaluations', this.pad.id, acces, this.identifiant)
			this.chargement = true
		}
	},
	modifierTexteReduit (actif) {
		const statut = actif ? 'active' : 'desactive'
		this.$socket.emit('modifiertextereduit', this.pad.id, statut, Number(this.pad.lignesTexteReduit) || 8, this.identifiant)
		this.chargement = true
	},
	modifierLignesTexteReduit (event) {
		const lignes = parseInt(event.target.value, 10)
		if (!Number.isInteger(lignes) || lignes < 3 || lignes > 50) {
			event.target.value = Number(this.pad.lignesTexteReduit) || 8
			return
		}
		if (lignes !== Number(this.pad.lignesTexteReduit)) {
			this.$socket.emit('modifiertextereduit', this.pad.id, this.pad.texteReduit === 'active' ? 'active' : 'desactive', lignes, this.identifiant)
			this.chargement = true
		}
	},
	estimerCaracteresTexteReduit () {
		const texte = document.querySelector('#blocs .bloc .contenu-texte')
		const largeur = texte && texte.clientWidth > 0 ? texte.clientWidth : (this.pad.largeur === 'large' ? 300 : 220)
		const caracteresParLigne = Math.floor(largeur / (16 * 0.47))
		return Math.round(caracteresParLigne * (Number(this.pad.lignesTexteReduit) || 8) / 10) * 10
	},
	modifierVisionneuse (visionneuse) {
		if (!this.pad.visionneuse || this.pad.visionneuse !== visionneuse) {
			this.$socket.emit('modifiervisionneuse', this.pad.id, visionneuse, this.identifiant)
			this.chargement = true
		}
	},
	fermerMenuOptions () {
		this.menu = ''
		const titrePad = document.querySelector('#titre-pad')
		if (titrePad) titrePad.value = this.pad.titre
		this.motsDePasseVisibles = {}
		this.gererFocus()
	},
	afficherModifierNom () {
		this.nomUtilisateur = this.nom
		this.elementPrecedent = (document.activeElement || document.body)
		this.modale = 'modifier-nom'
		this.$nextTick(() => {
			document.querySelector('#champ-nom')?.focus()
		})
	},
	modifierNom () {
		const nom = this.nomUtilisateur
		if (nom !== '') {
			this.$socket.emit('modifiernom', this.pad.id, nom, this.identifiant)
			this.chargement = true
			this.fermerModaleModifierNom()
		}
	},
	fermerModaleModifierNom () {
		this.modale = ''
		this.nomUtilisateur = ''
		this.gererFocus()
	},
	modifierCaracteristique (identifiant, caracteristique, valeur) {
		this.blocs.forEach((item) => {
			if (item.identifiant === identifiant && item.hasOwnProperty(caracteristique)) {
				item[caracteristique] = valeur
			}
		})
		this.commentaires.forEach((commentaire) => {
			if (commentaire.identifiant === identifiant && commentaire.hasOwnProperty(caracteristique)) {
				commentaire[caracteristique] = valeur
			}
		})
		this.activite.forEach((entree) => {
			if (entree.identifiant === identifiant && entree.hasOwnProperty(caracteristique)) {
				entree[caracteristique] = valeur
			}
		})
		this.messagesChat.forEach((message) => {
			if (message.identifiant === identifiant && message.hasOwnProperty(caracteristique)) {
				message[caracteristique] = valeur
			}
		})
		this.utilisateurs.forEach((utilisateur) => {
			if (utilisateur.identifiant === identifiant && utilisateur.hasOwnProperty(caracteristique)) {
				utilisateur[caracteristique] = valeur
			}
		})
	},
	afficherExporterPad (format) {
		this.messageConfirmation = format === 'web' ? this.$t('confirmationExporterPadWeb') : this.$t('confirmationExporterPad')
		this.typeConfirmation = format === 'web' ? 'exporter-pad-web' : 'exporter-pad'
		this.elementPrecedent = (document.activeElement || document.body)
		this.modaleConfirmation = true
		this.$nextTick(() => {
			document.querySelector('.modale .bouton')?.focus()
		})
	},
	exporterPad (format) {
		this.modaleConfirmation = false
		this.chargement = true
		axios.post(this.hote + '/api/exporter-pad', {
			padId: this.pad.id,
			identifiant: this.identifiant,
			admin: '',
			format
		}).then((reponse) => {
			this.chargement = false
			saveAs('/temp/' + reponse.data, 'pad-' + this.pad.id + (format === 'web' ? '-web' : '') + '.zip')
		}).catch((err) => {
			this.chargement = false
			if (err.response?.data === 'erreur_export') {
				this.message = this.$t('erreurExportPad')
			} else if (err.response?.data === 'non_autorise') {
				this.message = this.$t('actionNonAutorisee')
			} else if (err.response?.data === 'pad_inexistant') {
				this.message = this.$t('padInexistant')
			} else {
				this.message = this.definirMessageErreur(err)
			}
		})
	},
	afficherViderPad () {
		this.messageConfirmation = this.$t('confirmationViderPad')
		this.typeConfirmation = 'vider-pad'
		this.suppressionColonnes = false
		this.elementPrecedent = (document.activeElement || document.body)
		this.modaleConfirmation = true
		this.$nextTick(() => {
			document.querySelector('.modale .bouton')?.focus()
		})
	},
	viderPad () {
		this.fermerModaleConfirmation()
		this.chargement = true
		const suppressionColonnes = this.pad.affichage === 'colonnes' && this.suppressionColonnes
		const titreColonne = (suppressionColonnes && this.pad.affichage === 'colonnes') ? this.$t('colonneSansTitre') : ''
		axios.post(this.hote + '/api/vider-pad', {
			padId: this.pad.id,
			identifiant: this.identifiant,
			suppressionColonnes: suppressionColonnes,
			titreColonne: titreColonne
		}).then((reponse) => {
			this.chargement = false
			this.activite = []
			this.pad.vues = 0
			this.pad.notification = []
			if (reponse.data && reponse.data.colonnes) {
				this.pad.colonnes = reponse.data.colonnes
				this.pad.affichageColonnes = reponse.data.affichageColonnes
			}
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
			this.notification = this.$t('padVide')
			this.$socket.emit('viderpad', this.pad.id, this.identifiant)
		}).catch((err) => {
			this.chargement = false
			if (err.response?.data === 'non_connecte') {
				window.location.replace('/')
			} else if (err.response?.data === 'erreur_vidage') {
				this.message = this.$t('erreurVidagePad')
			} else if (err.response?.data === 'non_autorise') {
				this.message = this.$t('actionNonAutorisee')
			} else {
				this.message = this.definirMessageErreur(err)
			}
		})
	},
	afficherSupprimerPad () {
		this.messageConfirmation = this.$t('confirmationSupprimerPad')
		this.typeConfirmation = 'supprimer-pad'
		this.elementPrecedent = (document.activeElement || document.body)
		this.modaleConfirmation = true
		this.$nextTick(() => {
			document.querySelector('.modale .bouton')?.focus()
		})
	},
	supprimerPad () {
		this.modaleConfirmation = false
		this.chargement = true
		axios.post(this.hote + '/api/supprimer-pad', {
			padId: this.pad.id,
			type: 'pad',
			identifiant: this.identifiant,
			admin: ''
		}).then(() => {
			window.location.replace('/')
		}).catch((err) => {
			this.chargement = false
			if (err.response?.data === 'non_connecte') {
				window.location.replace('/')
			} else if (err.response?.data === 'erreur_suppression') {
				this.message = this.$t('erreurSuppressionPad')
			} else if (err.response?.data === 'non_autorise') {
				this.message = this.$t('actionNonAutorisee')
			} else {
				this.message = this.definirMessageErreur(err)
			}
		})
	}
}
