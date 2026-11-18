export default {
	ecouterSocketBlocs () {
		this.$socket.on('limitecapsules', (limite) => {
			this.chargement = false
			this.message = this.$t('limiteCapsules', { limite: limite })
		})
		this.$socket.on('ajouterbloc', (donnees) => {
			this.action = 'ajouter'
			this.utilisateur = donnees.identifiant
			if (donnees.visibilite === 'visible' || this.admin || (this.pad.contributions === 'moderees' && (this.utilisateur === this.identifiant))) {
				if (this.pad.affichage === 'colonnes') {
					if (this.pad.ordre === 'decroissant') {
						this.colonnes[donnees.colonne].unshift(donnees)
					} else {
						this.colonnes[donnees.colonne].push(donnees)
					}
				}
				if (this.pad.ordre === 'decroissant') {
					this.blocs.unshift(donnees)
				} else {
					this.blocs.push(donnees)
				}
				if (donnees.hasOwnProperty('activiteId')) {
					this.activite.unshift({ id: donnees.activiteId, bloc: donnees.bloc, identifiant: donnees.identifiant, nom: donnees.nom, titre: donnees.titre, date: donnees.date, type: 'bloc-ajoute' })
				}
				if (!donnees.hasOwnProperty('texte')) {
					this.recupererBloc(donnees.bloc)
				}
				if (this.admin || this.pad.affichage !== 'colonnes' || (this.pad.affichage === 'colonnes' && this.affichageColonnes[donnees.colonne])) {
					this.$nextTick(() => {
						const bloc = document.querySelector('#' + donnees.bloc)
						bloc.classList.add('anime')
						bloc.addEventListener('animationend', () => {
							bloc.classList.remove('anime')
						})
					})
				}
				if (this.utilisateur === this.identifiant) {
					this.$nextTick(() => {
						const bloc = document.querySelector('#' + donnees.bloc)
						bloc.scrollIntoView()
					})
				} else if (this.verifierBlocVisible(donnees.bloc, donnees.colonne)) {
					this.annoncerActiviteBloc(donnees, 'aCree')
				}
			}
		})
		this.$socket.on('dupliquerbloc', (donnees) => {
			this.action = 'dupliquer'
			this.utilisateur = donnees.identifiant
			if (this.utilisateur === this.identifiant) {
				this.bloc = donnees.bloc
			}
			if (donnees.visibilite === 'visible' || this.admin || (this.pad.contributions === 'moderees' && (this.utilisateur === this.identifiant))) {
				const inserer = (liste) => {
					const index = liste.findIndex((item) => item.bloc === donnees.blocOrigine)
					if (index === -1) {
						if (this.pad.ordre === 'decroissant') {
							liste.unshift(donnees)
						} else {
							liste.push(donnees)
						}
					} else if (this.pad.ordre === 'decroissant') {
						liste.splice(index, 0, donnees)
					} else {
						liste.splice(index + 1, 0, donnees)
					}
				}
				if (this.pad.affichage === 'colonnes' && this.colonnes[donnees.colonne]) {
					inserer(this.colonnes[donnees.colonne])
				}
				inserer(this.blocs)
				if (donnees.hasOwnProperty('activiteId')) {
					this.activite.unshift({ id: donnees.activiteId, bloc: donnees.bloc, identifiant: donnees.identifiant, nom: donnees.nom, titre: donnees.titre, date: donnees.date, type: 'bloc-duplique' })
				}
				if (!donnees.hasOwnProperty('texte')) {
					this.recupererBloc(donnees.bloc)
				}
				if (this.admin || this.pad.affichage !== 'colonnes' || (this.pad.affichage === 'colonnes' && this.affichageColonnes[donnees.colonne])) {
					const auteur = (this.utilisateur === this.identifiant)
					this.$nextTick(() => {
						const bloc = document.querySelector('#' + donnees.bloc)
						if (!bloc) return
						bloc.classList.add('anime')
						bloc.addEventListener('animationend', () => {
							bloc.classList.remove('anime')
						})
						if (auteur) {
							bloc.scrollIntoView()
						}
					})
				}
				if (this.utilisateur !== this.identifiant && this.verifierBlocVisible(donnees.bloc, donnees.colonne)) {
					this.annoncerActiviteBloc(donnees, 'aDuplique')
				}
			}
			this.chargement = false
		})
		this.$socket.on('modifierbloc', (donnees) => {
			if (this.blocs.map((e) => { return e.bloc }).includes(donnees.bloc)) {
				this.action = 'modifier'
				const donneesCompletes = donnees.hasOwnProperty('texte')
				if (this.pad.affichage === 'colonnes') {
					let indexColonne = donnees.colonne
					if (indexColonne === undefined || !this.colonnes[indexColonne]) {
						indexColonne = this.colonnes.findIndex((colonne) => colonne.some((item) => item.bloc === donnees.bloc))
					}
					const indexBlocColonne = (indexColonne !== -1 && this.colonnes[indexColonne]) ? this.colonnes[indexColonne].findIndex(item => item.bloc === donnees.bloc) : -1
					if (indexBlocColonne !== -1) {
						const item = this.colonnes[indexColonne][indexBlocColonne]
						if (donnees.visibilite === 'privee' && !this.admin) {
							this.colonnes[indexColonne].splice(indexBlocColonne, 1)
						} else {
							this.colonnes[indexColonne][indexBlocColonne] = { bloc: donnees.bloc, identifiant: item.identifiant, nom: item.nom, titre: donneesCompletes ? donnees.titre : item.titre, texte: donneesCompletes ? donnees.texte : item.texte, media: donneesCompletes ? donnees.media : item.media, mediaUrl: donneesCompletes ? donnees.mediaUrl : item.mediaUrl, alt: donneesCompletes ? donnees.alt : item.alt, iframe: donneesCompletes ? donnees.iframe : item.iframe, type: donneesCompletes ? donnees.type : item.type, source: donneesCompletes ? donnees.source : item.source, vignette: donneesCompletes ? donnees.vignette : item.vignette, vignetteUrl: donneesCompletes ? donnees.vignetteUrl : item.vignetteUrl, date: item.date, modifie: donnees.modifie, couleur: donnees.couleur, etiquettes: donneesCompletes ? donnees.etiquettes : item.etiquettes, commentaires: item.commentaires, commentairesEnAttente: item.commentairesEnAttente, evaluations: item.evaluations, colonne: item.colonne, visibilite: donnees.visibilite, activiteId: item.activiteId }
						}
					}
				}
				const indexBloc = this.blocs.findIndex(item => item.bloc === donnees.bloc)
				if (indexBloc !== -1) {
					const item = this.blocs[indexBloc]
					this.utilisateur = donnees.identifiant
					if (donnees.visibilite === 'privee' && !this.admin) {
						this.blocs.splice(indexBloc, 1)
					} else {
						this.blocs.splice(indexBloc, 1, { bloc: donnees.bloc, identifiant: item.identifiant, nom: item.nom, titre: donneesCompletes ? donnees.titre : item.titre, texte: donneesCompletes ? donnees.texte : item.texte, media: donneesCompletes ? donnees.media : item.media, mediaUrl: donneesCompletes ? donnees.mediaUrl : item.mediaUrl, alt: donneesCompletes ? donnees.alt : item.alt, iframe: donneesCompletes ? donnees.iframe : item.iframe, type: donneesCompletes ? donnees.type : item.type, source: donneesCompletes ? donnees.source : item.source, vignette: donneesCompletes ? donnees.vignette : item.vignette, vignetteUrl: donneesCompletes ? donnees.vignetteUrl : item.vignetteUrl, date: item.date, modifie: donnees.modifie, couleur: donnees.couleur, etiquettes: donneesCompletes ? donnees.etiquettes : item.etiquettes, commentaires: item.commentaires, commentairesEnAttente: item.commentairesEnAttente, evaluations: item.evaluations, colonne: item.colonne, visibilite: donnees.visibilite, activiteId: item.activiteId })
					}
				}
				if (donnees.hasOwnProperty('activiteId')) {
					this.activite.unshift({ id: donnees.activiteId, bloc: donnees.bloc, identifiant: donnees.identifiant, nom: donnees.nom, titre: donnees.titre, date: donnees.modifie, type: 'bloc-modifie' })
				}
				if (!donneesCompletes && !(donnees.visibilite === 'privee' && !this.admin)) {
					this.recupererBloc(donnees.bloc)
				}
				if (donnees.identifiant !== this.identifiant && !(donnees.visibilite === 'privee' && !this.admin) && this.verifierBlocVisible(donnees.bloc, donnees.colonne)) {
					this.annoncerActiviteBloc(donnees, 'aModifie')
				}
			}
		})
		this.$socket.on('copierbloc', () => {
			this.chargement = false
			this.notification = this.$t('capsuleCopiee')
		})
		this.$socket.on('recupererbloc', (donnees) => {
			const verifierBloc = (item) => {
				item.titre = donnees.titre
				item.texte = donnees.texte
				item.media = donnees.media
				item.mediaUrl = donnees.mediaUrl
				item.alt = donnees.alt
				item.iframe = donnees.iframe
				item.vignette = donnees.vignette
				item.vignetteUrl = donnees.vignetteUrl
				if (donnees.hasOwnProperty('etiquettes')) item.etiquettes = donnees.etiquettes
			}
			this.mettreAJourBloc(donnees.bloc, verifierBloc)
			if (this.modaleDiaporama && this.donneesBloc.bloc === donnees.bloc) {
				verifierBloc(this.donneesBloc)
			}
			if (this.modale === 'bloc' && this.mode === 'edition' && this.bloc === donnees.bloc && this.texte === undefined) {
				if (!this.texte) {
					this.texte = donnees.texte
					const contenuEditeur = document.querySelector('#texte .contenu-editeur')
					if (contenuEditeur) {
						contenuEditeur.innerHTML = this.formaterHTML(this.texte)
					}
				}
				if (!this.titre) {
					this.titre = donnees.titre
				}
				if (Array.isArray(donnees.etiquettes) && this.etiquettes.length === 0) {
					this.etiquettes = JSON.parse(JSON.stringify(donnees.etiquettes))
				}
				if (!this.media && !this.iframe) {
					this.media = donnees.media
					this.alt = typeof donnees.alt === 'string' ? donnees.alt : ''
					this.iframe = donnees.iframe
					if (donnees.iframe !== '') {
						this.lien = donnees.media
					}
					if (donnees.vignette && typeof donnees.vignette === 'string') {
						this.vignette = donnees.vignette
						this.vignetteDefaut = this.vignette
					}
				}
			}
		})
		this.$socket.on('autoriserbloc', (donnees) => {
			if ((this.pad.contributions === 'moderees' && (donnees.identifiant === this.identifiant)) || this.admin) {
				if (this.pad.affichage === 'colonnes') {
					this.colonnes.forEach((colonne, indexColonne) => {
						colonne.forEach((item, index) => {
							if (item.bloc === donnees.bloc) {
								this.colonnes[indexColonne][index].visibilite = 'visible'
								if (donnees.moderation === 'privee') {
									this.colonnes[indexColonne][index].date = donnees.date
								}
								if (this.colonnes[indexColonne][index].hasOwnProperty('modifie')) {
									delete this.colonnes[indexColonne][index].modifie
								}
							}
						})
					})
				}
				this.blocs.forEach((item, index) => {
					if (item.bloc === donnees.bloc) {
						this.blocs[index].visibilite = 'visible'
						if (donnees.moderation === 'privee') {
							this.blocs[index].date = donnees.date
						}
						if (this.blocs[index].hasOwnProperty('modifie')) {
							delete this.blocs[index].modifie
						}
					}
				})
				this.chargement = false
			} else {
				this.blocs.splice(donnees.indexBloc, 0, donnees)
				if (this.pad.affichage === 'colonnes') {
					this.colonnes[donnees.colonne].splice(donnees.indexBlocColonne, 0, donnees)
				}
				if (this.verifierBlocVisible(donnees.bloc, donnees.colonne)) {
					this.annoncerActiviteBloc(donnees, 'aCree')
				}
			}
			if (donnees.moderation === 'moderee') {
				if (donnees.publication && !this.activite.some((entree) => { return entree.id === donnees.publication.activiteId && entree.type === 'bloc-ajoute' })) {
					this.activite.unshift({ id: donnees.publication.activiteId, bloc: donnees.bloc, identifiant: donnees.publication.identifiant, nom: donnees.publication.nom, titre: donnees.titre, date: donnees.publication.date, type: 'bloc-ajoute' })
				}
				this.activite.unshift({ id: donnees.activiteId, bloc: donnees.bloc, identifiant: donnees.admin, nom: donnees.nomAdmin, titre: donnees.titre, date: donnees.date, type: 'bloc-valide' })
			} else {
				this.activite.unshift({ id: donnees.activiteId, bloc: donnees.bloc, identifiant: donnees.identifiant, nom: donnees.nom, titre: donnees.titre, date: donnees.date, type: 'bloc-ajoute' })
			}
			this.$nextTick(() => {
				const bloc = document.querySelector('#' + donnees.bloc)
				if (bloc !== null) {
					bloc.classList.add('anime')
					bloc.addEventListener('animationend', () => {
						bloc.classList.remove('anime')
					})
				}
			})
			if (this.admin && this.identifiant === donnees.admin && donnees.moderation === 'moderee') {
				this.notification = this.$t('capsuleValidee')
			} else if (this.admin && this.identifiant === donnees.admin && donnees.moderation === 'privee') {
				this.notification = this.$t('capsuleVisible')
			} else if (!this.admin && donnees.identifiant === this.identifiant) {
				this.notification = this.$t('capsulePubliee', { titre: donnees.titre })
			}
			if (this.modaleDiaporama) {
				this.$nextTick(() => {
					this.chargerDiapositive()
				})
			}
		})
		this.$socket.on('deplacerbloc', (donnees) => {
			this.utilisateur = donnees.identifiant
			const blocActif = document.querySelector('.bloc.actif')
			let blocId = ''
			if (blocActif && this.utilisateur !== this.identifiant) {
				blocId = blocActif.id
			}
			if (this.admin && this.pad.affichage === 'colonnes') {
				this.definirColonnes(donnees.blocs)
			} else if (this.admin && this.pad.affichage !== 'colonnes') {
				this.blocs = donnees.blocs
			} else if (!this.admin) {
				let blocs
				if (this.pad.contributions === 'moderees') {
					blocs = donnees.blocs.filter((element) => {
						return element.visibilite === 'visible' || (element.visibilite === 'masquee' && element.identifiant === this.identifiant)
					})
				} else {
					blocs = donnees.blocs.filter((element) => {
						return element.visibilite !== 'privee'
					})
				}
				if (this.pad.affichage === 'colonnes') {
					this.definirColonnes(blocs)
				} else {
					this.blocs = blocs
				}
			}
			if (this.utilisateur !== this.identifiant) {
				this.annoncer(this.$t('capsulesReorganisees'))
			} else if (this.annonceDeplacement !== '') {
				this.annoncer(this.annonceDeplacement)
				this.annonceDeplacement = ''
			}
			this.$nextTick(() => {
				if (blocActif && this.utilisateur !== this.identifiant && document.querySelector('#' + blocId)) {
					blocActif.classList.remove('actif')
					document.querySelector('#' + blocId).classList.add('actif')
					document.querySelector('#' + blocId)?.focus()
				}
			})
			this.chargement = false
		})
		this.$socket.on('supprimerbloc', (donnees) => {
			this.action = 'supprimer'
			if (this.pad.affichage === 'colonnes') {
				const indexBlocColonne = this.colonnes[donnees.colonne].findIndex(item => item.bloc === donnees.bloc)
				if (indexBlocColonne !== -1) {
					this.colonnes[donnees.colonne].splice(indexBlocColonne, 1)
				}
			}
			const indexBloc = this.blocs.findIndex(item => item.bloc === donnees.bloc)
			if (indexBloc !== -1) {
				this.utilisateur = donnees.identifiant
				this.blocs.splice(indexBloc, 1)
				if (donnees.identifiant !== this.identifiant && this.verifierBlocVisible(donnees.bloc, donnees.colonne)) {
					this.annoncerActiviteBloc(donnees, 'aSupprime')
				}
			}
			if (this.modale === 'bloc' && this.bloc === donnees.bloc) {
				this.fermerModaleBloc()
				this.notification = this.$t('capsuleSupprimeeUtilisateur')
			}
			this.activite.unshift({ id: donnees.activiteId, bloc: donnees.bloc, identifiant: donnees.identifiant, nom: donnees.nom, titre: donnees.titre, date: donnees.date, type: 'bloc-supprime' })
		})
		this.$socket.on('verifiermodifierbloc', (bloc, identifiant) => {
			if (this.modale === 'bloc' && this.bloc === bloc) {
				this.$socket.emit('reponsemodifierbloc', this.pad.id, identifiant, true)
			} else {
				this.$socket.emit('reponsemodifierbloc', this.pad.id, identifiant, false)
			}
		})
		this.$socket.on('reponsemodifierbloc', (identifiant, reponse) => {
			if (this.identifiant === identifiant && reponse === true) {
				this.notification = this.$t('capsuleEnCoursModification')
			}
		})
	}
}
