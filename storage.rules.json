service firebase.storage {
  match /b/oncart.appspot.com/o {
    match /{allPaths=**} {
      allow read;
      allow write: if (
        // ensure user is logged in
        (request.auth != null) &&
        // ensure uploads are jpegs and < 5mb
        (request.resource == null || request.resource.contentType.matches('image/jpeg') && request.resource.size < 5 * 1024 * 1024) &&
        // ensure deletes can only be carried out by owners or contributors
        (resource == null || request.auth.uid == resource.metadata.owner || request.auth.uid == resource.metadata.contributor)
      )
    }
  }
}
